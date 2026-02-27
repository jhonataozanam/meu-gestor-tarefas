import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Plus, 
  MoreVertical, 
  Calendar, 
  Folder, 
  ArrowRight,
  Trash2,
  ChevronDown,
  ChevronRight,
  Edit2,
  Tag,
  ListChecks,
  X,
  ChevronUp,
  Settings,
  Shield,
  User,
  ArrowLeft,
  Link2,
  Sun,
  Moon
} from 'lucide-react';

// Dados iniciais baseados na imagem do utilizador
const INITIAL_DATA = [
  { id: '1', list: 'tarefas', title: 'Kevin e Pablo - Novos funis', description: 'Pablo, bom dia.\nConsegue pedir para o Jhonata segmentar essa visão por origens? Acredito que vai...', completed: false, dueDate: 'Amanhã', project: null, tags: ['marketing', 'urgente'], subtasks: [{id: 's1', title: 'Falar com Jhonata', completed: false}], relations: [] },
  { id: '2', list: 'tarefas', title: 'Campo campanha', description: 'Criar campo para classificar os formulário como Campanhas que geram leads ou não.\nOlhar com o Filipe Lino', completed: false, dueDate: 'Amanhã', project: null, tags: [], subtasks: [], relations: [] },
  { id: '3', list: 'projetos', title: 'Pipeline Integrative Franquia', description: 'Validar se ainda tem necessidade\nTem varios Formulário que jogam na pipeline...', completed: false, dueDate: null, project: 'Operações SH', tags: [], subtasks: [], relations: [] },
  { id: '4', list: 'notas', title: 'Observações Gerais', description: 'Porque tem um fluxo para popular o campo SH - Etapa do Negócio?', completed: false, dueDate: null, project: null, tags: [], subtasks: [], relations: [] },
  { id: '5', list: 'notas', title: 'Ana Camila para Ashley tarefas', description: '', completed: false, dueDate: null, project: null, tags: [], subtasks: [], relations: [] },
  { id: '6', list: 'notas', title: 'Filipe Lino', description: 'Listar todos os formulário que geraram demanda', completed: false, dueDate: null, project: null, tags: [], subtasks: [], relations: [] },
  { id: '7', list: 'notas', title: 'Comitê de receita SH', description: 'Funil de venda para cada origem - Indicação, Campanha, website etc', completed: false, dueDate: null, project: null, tags: [], subtasks: [], relations: [] },
  { id: '8', list: 'notas', title: 'Alinhamento Support Health + Metricstage', description: 'Tirar o nome Mais Chat', completed: false, dueDate: null, project: null, tags: [], subtasks: [], relations: [] },
  { id: '9', list: 'notas', title: 'Notas - Comitê de Dados - 23-02-2026', description: 'campo calculado no negocido de quantos negocio esse contato tem na nossas pipeline...', completed: false, dueDate: null, project: null, tags: [], subtasks: [], relations: [] },
];

const INITIAL_TAGS = ['marketing', 'urgente', 'reunião', 'operação', 'dúvida'];
const INITIAL_PROJECTS = ['Operações SH', 'Marketing', 'Desenvolvimento', 'Pessoal'];

// --- COMPONENTE DE CARTÃO (ITEM) ---
// Separado do App principal para evitar perda de estado de expansão nos re-renders
const ItemCard = ({ 
  item, 
  items, 
  updateItem, 
  toggleComplete, 
  deleteItem, 
  moveItem, 
  addRelation, 
  removeRelation, 
  globalTags, 
  globalProjects, 
  t 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDescription, setEditDescription] = useState(item.description || '');
  const [newSubtask, setNewSubtask] = useState('');
  const [editDueDate, setEditDueDate] = useState(() => {
    if (item.dueDate === 'Amanhã' || item.dueDate === 'Sem data') return '';
    return item.dueDate || '';
  });

  const handleSaveDetails = () => {
    updateItem(item.id, { 
      title: editTitle, 
      description: editDescription,
      dueDate: editDueDate || (item.list === 'tarefas' ? 'Sem data' : null)
    });
  };

  const toggleTag = (tag) => {
    const currentTags = item.tags || [];
    if (currentTags.includes(tag)) {
      updateItem(item.id, { tags: currentTags.filter(t => t !== tag) });
    } else {
      updateItem(item.id, { tags: [...currentTags, tag] });
    }
  };

  const handleAddSubtask = (e) => {
    if (e.key === 'Enter' && newSubtask.trim()) {
      e.preventDefault();
      const newSt = { id: Date.now().toString(), title: newSubtask.trim(), completed: false };
      updateItem(item.id, { subtasks: [...(item.subtasks || []), newSt] });
      setNewSubtask('');
    }
  };

  const toggleSubtask = (subId) => {
    const updated = (item.subtasks || []).map(st => st.id === subId ? { ...st, completed: !st.completed } : st);
    updateItem(item.id, { subtasks: updated });
  };

  const deleteSubtask = (subId) => {
    updateItem(item.id, { subtasks: (item.subtasks || []).filter(st => st.id !== subId) });
  };

  const subtasks = item.subtasks || [];
  const completedSubtasks = subtasks.filter(st => st.completed).length;

  if (isExpanded) {
    return (
      <div className={`${t.cardExpanded} border rounded-lg p-3 mb-2 transition-all`}>
        <div className="flex flex-col gap-3">
          {/* Cabeçalho do Card Expandido */}
          <div className="flex items-start gap-3">
            <button onClick={(e) => { e.stopPropagation(); toggleComplete(item.id); }} className={`mt-1 flex-shrink-0 ${t.textMuted} hover:text-blue-500 transition-colors`}>
              {item.completed ? <CheckCircle2 className="w-5 h-5 text-blue-500" /> : <Circle className="w-5 h-5" />}
            </button>
            <input
              autoFocus
              className={`flex-1 border-b border-transparent ${t.inputBase} px-1 py-1 text-sm font-medium focus:outline-none transition-colors`}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSaveDetails}
              placeholder="Título..."
            />
            <button onClick={() => { handleSaveDetails(); setIsExpanded(false); }} className={`p-1 ${t.textMuted} hover:${t.textTitle} ${t.badgeSubtask} rounded`}>
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
          
          {/* Descrição */}
          <div className="ml-8">
            <textarea
              className={`w-full ${t.inputDashed} rounded px-2 py-1.5 text-xs min-h-[60px] resize-y focus:outline-none focus:border-blue-500 border`}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              onBlur={handleSaveDetails}
              placeholder="Descrição ou notas adicionais..."
            />
          </div>

          {/* Subtarefas */}
          <div className="ml-8 mt-2">
            <h5 className={`text-[10px] font-semibold ${t.textMuted} uppercase tracking-wider mb-2 flex items-center gap-1`}>
              <ListChecks className="w-3 h-3" /> Subtarefas ({completedSubtasks}/{subtasks.length})
            </h5>
            <div className="flex flex-col gap-1.5 mb-2">
              {subtasks.map(st => (
                <div key={st.id} className="flex items-center gap-2 group/st">
                  <button onClick={() => toggleSubtask(st.id)} className={`${t.textMuted} hover:text-blue-500`}>
                    {st.completed ? <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" /> : <Circle className="w-3.5 h-3.5" />}
                  </button>
                  <span className={`text-xs flex-1 ${st.completed ? `${t.textSoft} line-through` : t.textTitle}`}>
                    {st.title}
                  </span>
                  <button onClick={() => deleteSubtask(st.id)} className={`${t.textSoft} hover:text-red-500 opacity-0 group-hover/st:opacity-100 transition-opacity`}>
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <input
              type="text"
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              onKeyDown={handleAddSubtask}
              placeholder="Adicionar subtarefa (Enter)"
              className={`w-full ${t.inputDashed} border border-dashed rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500`}
            />
          </div>

          {/* Tags (Modo Utilizador) */}
          <div className="ml-8 mt-2">
            <h5 className={`text-[10px] font-semibold ${t.textMuted} uppercase tracking-wider mb-2 flex items-center gap-1`}>
              <Tag className="w-3 h-3" /> Etiquetas Disponíveis
            </h5>
            <div className="flex flex-wrap items-center gap-2">
              {globalTags.length === 0 && (
                <span className={`text-xs ${t.textSoft} italic`}>Nenhuma tag criada pelo administrador.</span>
              )}
              {globalTags.map(tag => {
                const isActive = (item.tags || []).includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors border ${
                      isActive 
                        ? 'bg-blue-600/20 border-blue-500/50 text-blue-600 dark:text-blue-300' 
                        : t.badgeTag
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Data de Conclusão / Prazo */}
          <div className="ml-8 mt-3">
            <h5 className={`text-[10px] font-semibold ${t.textMuted} uppercase tracking-wider mb-2 flex items-center gap-1`}>
              <Calendar className="w-3 h-3" /> Data de Conclusão / Prazo
            </h5>
            <input
              type="date"
              value={editDueDate}
              onChange={(e) => {
                setEditDueDate(e.target.value);
                updateItem(item.id, { 
                  dueDate: e.target.value || (item.list === 'tarefas' ? 'Sem data' : null) 
                });
              }}
              className={`${t.inputDashed} border rounded px-2 py-1.5 text-xs focus:outline-none focus:border-blue-500 cursor-pointer`}
              style={{ colorScheme: t.colorScheme }}
            />
          </div>

          {/* Relações */}
          <div className={`ml-8 mt-3 pt-3 border-t ${t.borderT}`}>
            <h5 className={`text-[10px] font-semibold ${t.textMuted} uppercase tracking-wider mb-2 flex items-center gap-1`}>
              <Link2 className="w-3 h-3" /> Relações
            </h5>
            <div className="flex flex-col gap-1.5 mb-2">
              {(item.relations || []).map(relId => {
                const relItem = items.find(i => i.id === relId);
                if (!relItem) return null;
                
                const listIcon = relItem.list === 'notas' ? '📝' : relItem.list === 'tarefas' ? '✅' : '📁';
                
                return (
                  <div key={relId} className={`flex items-center justify-between ${t.badgeSubtask} border rounded px-2 py-1.5 text-xs`}>
                    <span className="truncate flex-1 mr-2" title={relItem.title}>
                      <span className="opacity-70 mr-1">{listIcon}</span> {relItem.title}
                    </span>
                    <button onClick={() => removeRelation(item.id, relId)} className={`${t.textSoft} hover:text-red-500 transition-colors p-0.5 rounded ${t.cardHover}`}>
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
            <select 
              className={`w-full ${t.inputDashed} border border-dashed rounded px-2 py-1.5 text-xs focus:outline-none focus:border-blue-500 cursor-pointer appearance-none`}
              onChange={(e) => {
                if (e.target.value) {
                  addRelation(item.id, e.target.value);
                  e.target.value = ""; 
                }
              }}
              defaultValue=""
            >
              <option value="" disabled>+ Adicionar relação...</option>
              {items
                .filter(i => i.id !== item.id && !(item.relations || []).includes(i.id))
                .map(i => {
                  const groupName = i.list === 'notas' ? 'Notas' : i.list === 'tarefas' ? 'Tarefas' : 'Projetos';
                  return (
                    <option key={i.id} value={i.id}>
                      {groupName}: {i.title.length > 40 ? i.title.substring(0, 40) + '...' : i.title}
                    </option>
                  );
                })
              }
            </select>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={() => !isExpanded && setIsExpanded(true)}
      className={`group relative ${t.card} border rounded-lg p-3 transition-colors cursor-pointer ${item.completed ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start gap-3">
        <button 
          onClick={(e) => { e.stopPropagation(); toggleComplete(item.id); }} 
          className={`mt-1 flex-shrink-0 ${t.textMuted} hover:text-blue-500 transition-colors`}
        >
          {item.completed ? <CheckCircle2 className="w-5 h-5 text-blue-500" /> : <Circle className="w-5 h-5" />}
        </button>
        
        <div className="flex-1 min-w-0">
          <h4 className={`text-sm font-medium ${t.textTitle} ${item.completed ? 'line-through' : ''}`}>
            {item.title}
          </h4>
          
          {item.description && (
            <div className={`mt-1 text-xs ${t.textMuted} whitespace-pre-wrap line-clamp-2`}>
              {item.description}
            </div>
          )}

          {/* Visualizadores de Tags, Subtarefas e Relações no modo colapsado */}
          {((item.tags && item.tags.length > 0) || (item.subtasks && item.subtasks.length > 0) || (item.relations && item.relations.length > 0)) && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {item.subtasks && item.subtasks.length > 0 && (
                <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md ${t.badgeSubtask} border ${completedSubtasks === subtasks.length ? 'text-green-600 dark:text-green-400' : ''}`}>
                  <ListChecks className="w-3 h-3" /> {completedSubtasks}/{subtasks.length}
                </span>
              )}
              {item.relations && item.relations.length > 0 && (
                <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md ${t.badgeSubtask} border`} title={`${item.relations.length} itens relacionados`}>
                  <Link2 className="w-3 h-3 text-blue-500" /> {item.relations.length}
                </span>
              )}
              {item.tags?.slice(0, 3).map(tag => (
                <span key={tag} className="inline-flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded text-blue-600 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800/50">
                  #{tag}
                </span>
              ))}
              {item.tags?.length > 3 && (
                <span className={`text-[10px] ${t.textSoft}`}>+{item.tags.length - 3}</span>
              )}
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {item.dueDate && item.dueDate !== 'Sem data' && (
              <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${t.badge}`}>
                <Calendar className="w-3 h-3" /> 
                {item.dueDate.includes('-') 
                  ? item.dueDate.split('-').reverse().join('/') 
                  : item.dueDate}
              </span>
            )}
            {item.list === 'projetos' && item.project && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/50">
                <Folder className="w-3 h-3" /> {item.project}
              </span>
            )}
          </div>
        </div>

        <div className="relative">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
            className={`p-1 ${t.textSoft} hover:${t.textTitle} rounded opacity-0 group-hover:opacity-100 transition-opacity`}
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className={`absolute right-0 top-6 w-48 ${t.menu} rounded-md border shadow-lg overflow-hidden z-10`}>
              <div className="py-1">
                <button onClick={(e) => { e.stopPropagation(); setIsExpanded(true); setShowMenu(false); }} className={`w-full text-left px-4 py-2 text-xs ${t.menuItem} flex items-center gap-2`}>
                  <Edit2 className="w-3 h-3" /> Editar
                </button>
                {item.list !== 'tarefas' && (
                  <button onClick={(e) => { e.stopPropagation(); moveItem(item.id, 'tarefas'); setShowMenu(false); }} className={`w-full text-left px-4 py-2 text-xs ${t.menuItem} flex items-center gap-2`}>
                    <ArrowRight className="w-3 h-3" /> Mover para Tarefas
                  </button>
                )}
                {item.list !== 'projetos' && globalProjects.length > 0 && (
                  <button onClick={(e) => { e.stopPropagation(); moveItem(item.id, 'projetos', globalProjects[0]); setShowMenu(false); }} className={`w-full text-left px-4 py-2 text-xs ${t.menuItem} flex items-center gap-2`}>
                    <ArrowRight className="w-3 h-3" /> Transformar em Projeto
                  </button>
                )}
                <div className={`h-px ${t.borderT} my-1`}></div>
                <button onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }} className={`w-full text-left px-4 py-2 text-xs text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-gray-600 flex items-center gap-2`}>
                  <Trash2 className="w-3 h-3" /> Apagar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  // Estado da Aplicação (Simulação de Base de Dados)
  const [items, setItems] = useState(INITIAL_DATA);
  const [globalTags, setGlobalTags] = useState(INITIAL_TAGS);
  const [globalProjects, setGlobalProjects] = useState(INITIAL_PROJECTS);

  // Controlo de Interface e Utilizador
  const [role, setRole] = useState('admin'); // 'admin' ou 'user'
  const [view, setView] = useState('dashboard'); // 'dashboard' ou 'admin'
  const [newItemTitle, setNewItemTitle] = useState('');
  const [activeList, setActiveList] = useState(null);
  
  // Estado do Tema (Modo Escuro / Modo Claro)
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Variáveis do Tema Dinâmico
  const t = {
    app: isDarkMode ? 'bg-gray-900 text-gray-200' : 'bg-gray-50 text-gray-800',
    header: isDarkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white/80 border-gray-200',
    textTitle: isDarkMode ? 'text-white' : 'text-gray-900',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-500',
    textSoft: isDarkMode ? 'text-gray-500' : 'text-gray-400',
    cardGroup: isDarkMode ? 'bg-gray-800/50 border-gray-800' : 'bg-gray-100/50 border-gray-200',
    card: isDarkMode ? 'bg-gray-800 border-gray-700 hover:border-gray-600' : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm',
    cardHover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100',
    cardExpanded: isDarkMode ? 'bg-gray-800 border-blue-500/50 shadow-lg' : 'bg-white border-blue-400 shadow-md',
    inputBase: isDarkMode ? 'bg-transparent text-gray-100 hover:border-gray-600 focus:border-blue-500' : 'bg-transparent text-gray-900 hover:border-gray-300 focus:border-blue-500',
    inputBox: isDarkMode ? 'bg-gray-700 border-gray-600 text-gray-100' : 'bg-white border-gray-300 text-gray-900',
    inputDashed: isDarkMode ? 'bg-gray-700/30 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-300 text-gray-700',
    badge: isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700',
    badgeSubtask: isDarkMode ? 'bg-gray-700/50 border-gray-600 text-gray-300' : 'bg-gray-100 border-gray-200 text-gray-700',
    badgeTag: isDarkMode ? 'bg-gray-700/30 border-gray-600 text-gray-400 hover:bg-gray-700' : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200',
    menu: isDarkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-white border-gray-200 text-gray-800 shadow-lg',
    menuItem: isDarkMode ? 'hover:bg-gray-600 text-gray-200' : 'hover:bg-gray-100 text-gray-800',
    btnAction: isDarkMode ? 'bg-gray-800 border-gray-700 hover:bg-gray-700 text-gray-300' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-600 shadow-sm',
    borderT: isDarkMode ? 'border-gray-700/50' : 'border-gray-200',
    colorScheme: isDarkMode ? 'dark' : 'light'
  };

  // Estados temporários para o painel de Admin
  const [newAdminTag, setNewAdminTag] = useState('');
  const [newAdminProject, setNewAdminProject] = useState('');

  // --- FUNÇÕES DE MANIPULAÇÃO DE DADOS ---

  const toggleComplete = (id) => {
    setItems(items.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const deleteItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id, updatedFields) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, ...updatedFields } : item
    ));
  };

  const addRelation = (id1, id2) => {
    setItems(prevItems => prevItems.map(item => {
      if (item.id === id1 && !(item.relations || []).includes(id2)) {
        return { ...item, relations: [...(item.relations || []), id2] };
      }
      if (item.id === id2 && !(item.relations || []).includes(id1)) {
        return { ...item, relations: [...(item.relations || []), id1] };
      }
      return item;
    }));
  };

  const removeRelation = (id1, id2) => {
    setItems(prevItems => prevItems.map(item => {
      if (item.id === id1) {
        return { ...item, relations: (item.relations || []).filter(r => r !== id2) };
      }
      if (item.id === id2) {
        return { ...item, relations: (item.relations || []).filter(r => r !== id1) };
      }
      return item;
    }));
  };

  const moveItem = (id, targetList, projectName = null) => {
    setItems(items.map(item => {
      if (item.id === id) {
        return { 
          ...item, 
          list: targetList, 
          project: projectName,
          dueDate: targetList === 'tarefas' && !item.dueDate ? 'Sem data' : item.dueDate
        };
      }
      return item;
    }));
  };

  const handleAddItem = (e, listId, project = null) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;

    const newItem = {
      id: Date.now().toString(),
      list: listId,
      title: newItemTitle,
      description: '',
      completed: false,
      dueDate: listId === 'tarefas' ? 'Sem data' : null,
      project: project,
      tags: [],
      subtasks: [],
      relations: []
    };

    setItems([newItem, ...items]);
    setNewItemTitle('');
    setActiveList(null);
  };

  // --- FUNÇÕES DE ADMINISTRAÇÃO ---

  const handleAddGlobalTag = (e) => {
    if (e.key === 'Enter' && newAdminTag.trim() && !globalTags.includes(newAdminTag.trim().toLowerCase())) {
      e.preventDefault();
      setGlobalTags([...globalTags, newAdminTag.trim().toLowerCase()]);
      setNewAdminTag('');
    }
  };

  const removeGlobalTag = (tagToRemove) => {
    setGlobalTags(globalTags.filter(t => t !== tagToRemove));
    // Opcional: Remover esta tag de todos os itens existentes
    setItems(items.map(item => ({
      ...item,
      tags: (item.tags || []).filter(t => t !== tagToRemove)
    })));
  };

  const handleAddGlobalProject = (e) => {
    if (e.key === 'Enter' && newAdminProject.trim() && !globalProjects.includes(newAdminProject.trim())) {
      e.preventDefault();
      setGlobalProjects([...globalProjects, newAdminProject.trim()]);
      setNewAdminProject('');
    }
  };

  const removeGlobalProject = (projectToRemove) => {
    setGlobalProjects(globalProjects.filter(p => p !== projectToRemove));
    // Move os itens desse projeto para 'tarefas' gerais se o projeto for apagado
    setItems(items.map(item => {
      if (item.project === projectToRemove) {
        return { ...item, list: 'tarefas', project: null, dueDate: 'Sem data' };
      }
      return item;
    }));
  };

  // --- AGRUPAMENTOS ---

  const notas = items.filter(i => i.list === 'notas');
  const tarefas = items.filter(i => i.list === 'tarefas');
  const projetos = items.filter(i => i.list === 'projetos');

  const tarefasAgrupadas = useMemo(() => {
    return tarefas.reduce((acc, tarefa) => {
      const grupo = tarefa.dueDate || 'Sem data';
      if (!acc[grupo]) acc[grupo] = [];
      acc[grupo].push(tarefa);
      return acc;
    }, {});
  }, [tarefas]);

  const projetosAgrupados = useMemo(() => {
    return projetos.reduce((acc, projeto) => {
      const grupo = projeto.project || 'Geral';
      if (!acc[grupo]) acc[grupo] = [];
      acc[grupo].push(projeto);
      return acc;
    }, {});
  }, [projetos]);

  // Props passadas para o componente de Cartão
  const sharedProps = {
    items,
    updateItem,
    toggleComplete,
    deleteItem,
    moveItem,
    addRelation,
    removeRelation,
    globalTags,
    globalProjects,
    t
  };

  return (
    <div className={`min-h-screen ${t.app} font-sans selection:bg-blue-500/30 transition-colors duration-200`}>
      
      {/* --- CABEÇALHO --- */}
      <header className={`border-b ${t.header} backdrop-blur-sm sticky top-0 z-20 transition-colors duration-200`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className={`text-xl font-semibold ${t.textTitle} flex items-center gap-2`}>
            <CheckCircle2 className="w-6 h-6 text-blue-500" />
            Gestor de Ações
          </h1>
          
          <div className="flex items-center gap-4">
            
            {/* Botão de Tema (Sol / Lua) */}
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-1.5 rounded-md border ${t.btnAction} transition-colors`}
              title={isDarkMode ? "Mudar para Modo Claro" : "Mudar para Modo Escuro"}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Simulador de Role (Apenas para demonstração) */}
            <div className={`flex items-center ${t.card} rounded-lg p-1 border`}>
              <button 
                onClick={() => { setRole('user'); setView('dashboard'); }}
                className={`px-3 py-1 text-xs font-medium rounded flex items-center gap-1 transition-colors ${role === 'user' ? 'bg-blue-600 text-white shadow-sm' : `${t.textMuted} hover:${t.textTitle}`}`}
              >
                <User className="w-3 h-3" /> Utilizador
              </button>
              <button 
                onClick={() => setRole('admin')}
                className={`px-3 py-1 text-xs font-medium rounded flex items-center gap-1 transition-colors ${role === 'admin' ? 'bg-blue-600 text-white shadow-sm' : `${t.textMuted} hover:${t.textTitle}`}`}
              >
                <Shield className="w-3 h-3" /> Admin
              </button>
            </div>

            {/* Botão de Configurações do Admin */}
            {role === 'admin' && view === 'dashboard' && (
              <button 
                onClick={() => setView('admin')}
                className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border ${t.btnAction} transition-colors`}
              >
                <Settings className="w-4 h-4" /> Configurações
              </button>
            )}
            
            {view === 'admin' && (
               <button 
               onClick={() => setView('dashboard')}
               className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/40 border-blue-300 dark:border-blue-900/50 px-3 py-2 rounded-lg border transition-colors"
             >
               <ArrowLeft className="w-4 h-4" /> Voltar ao Painel
             </button>
            )}
          </div>
        </div>
      </header>


      {/* --- VISTA DE ADMINISTRAÇÃO --- */}
      {view === 'admin' && (
        <main className="max-w-4xl mx-auto px-6 py-8">
          <div className="mb-8">
            <h2 className={`text-2xl font-bold ${t.textTitle} flex items-center gap-2 mb-2`}>
              <Settings className={`w-6 h-6 ${t.textMuted}`} /> Painel de Administração
            </h2>
            <p className={`text-sm ${t.textMuted}`}>Gere as configurações globais do sistema que afetam todos os utilizadores.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Gestão de Tags */}
            <div className={`${t.card} border rounded-xl p-5`}>
              <h3 className={`text-lg font-medium ${t.textTitle} flex items-center gap-2 mb-4`}>
                <Tag className="w-5 h-5 text-blue-500" /> Gestão de Tags
              </h3>
              
              <div className="mb-4">
                <input
                  type="text"
                  value={newAdminTag}
                  onChange={(e) => setNewAdminTag(e.target.value)}
                  onKeyDown={handleAddGlobalTag}
                  placeholder="Nova tag (Prima Enter)..."
                  className={`w-full ${t.inputBox} border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500`}
                />
              </div>

              <div className="space-y-2">
                {globalTags.length === 0 && <p className={`text-sm ${t.textSoft} italic`}>Nenhuma tag criada.</p>}
                {globalTags.map(tag => (
                  <div key={tag} className={`flex items-center justify-between ${t.badgeSubtask} border rounded-lg px-3 py-2`}>
                    <span className={`text-sm ${t.textTitle}`}>#{tag}</span>
                    <button 
                      onClick={() => removeGlobalTag(tag)}
                      className={`p-1 ${t.textSoft} hover:text-red-500 ${t.badgeTag} rounded transition-colors`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Gestão de Projetos */}
            <div className={`${t.card} border rounded-xl p-5`}>
              <h3 className={`text-lg font-medium ${t.textTitle} flex items-center gap-2 mb-4`}>
                <Folder className="w-5 h-5 text-purple-500" /> Categorias de Projetos
              </h3>
              
              <div className="mb-4">
                <input
                  type="text"
                  value={newAdminProject}
                  onChange={(e) => setNewAdminProject(e.target.value)}
                  onKeyDown={handleAddGlobalProject}
                  placeholder="Novo projeto (Prima Enter)..."
                  className={`w-full ${t.inputBox} border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500`}
                />
              </div>

              <div className="space-y-2">
                {globalProjects.length === 0 && <p className={`text-sm ${t.textSoft} italic`}>Nenhum projeto criado.</p>}
                {globalProjects.map(project => (
                  <div key={project} className={`flex items-center justify-between ${t.badgeSubtask} border rounded-lg px-3 py-2`}>
                    <span className={`text-sm ${t.textTitle}`}>{project}</span>
                    <button 
                      onClick={() => removeGlobalProject(project)}
                      className={`p-1 ${t.textSoft} hover:text-red-500 ${t.badgeTag} rounded transition-colors`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      )}


      {/* --- VISTA DE DASHBOARD (Utilizadores) --- */}
      {view === 'dashboard' && (
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            
            {/* Coluna 1: Bloco de Notas */}
            <section className={`${t.cardGroup} rounded-xl p-4 border flex flex-col gap-4`}>
              <div className="flex items-center justify-between mb-2">
                <h2 className={`text-base font-semibold ${t.textTitle} flex items-center gap-2`}>
                  Bloco de Notas
                  <span className={`text-xs ${t.badge} py-0.5 px-2 rounded-full`}>{notas.filter(n => !n.completed).length}</span>
                </h2>
              </div>

              {activeList === 'notas' ? (
                <form onSubmit={(e) => handleAddItem(e, 'notas')} className="mb-2">
                  <input
                    autoFocus
                    type="text"
                    placeholder="Escrever nota rápida..."
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    onBlur={() => !newItemTitle && setActiveList(null)}
                    className={`w-full ${t.inputBox} border text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                  />
                </form>
              ) : (
                <button 
                  onClick={() => setActiveList('notas')}
                  className={`flex items-center gap-2 text-sm ${t.textMuted} hover:${t.textTitle} py-2 border border-dashed ${t.borderT} rounded-lg justify-center ${t.btnAction} transition-colors`}
                >
                  <Plus className="w-4 h-4" /> Adicionar nota
                </button>
              )}

              <div className="flex flex-col gap-2">
                {notas.filter(n => !n.completed).map(nota => <ItemCard key={nota.id} item={nota} {...sharedProps} />)}
                
                {notas.filter(n => n.completed).length > 0 && (
                  <div className="mt-4">
                    <h3 className={`text-xs font-semibold ${t.textSoft} uppercase tracking-wider mb-2`}>Concluídas ({notas.filter(n => n.completed).length})</h3>
                    <div className="flex flex-col gap-2">
                      {notas.filter(n => n.completed).map(nota => <ItemCard key={nota.id} item={nota} {...sharedProps} />)}
                    </div>
                  </div>
                )}
              </div>
            </section>


            {/* Coluna 2: Minhas Tarefas */}
            <section className={`${t.cardGroup} rounded-xl p-4 border flex flex-col gap-4`}>
              <div className="flex items-center justify-between mb-2">
                <h2 className={`text-base font-semibold ${t.textTitle} flex items-center gap-2`}>
                  Minhas Tarefas
                  <span className="text-xs bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 py-0.5 px-2 rounded-full">{tarefas.filter(t => !t.completed).length}</span>
                </h2>
              </div>

              {activeList === 'tarefas' ? (
                <form onSubmit={(e) => handleAddItem(e, 'tarefas')} className="mb-2">
                  <input
                    autoFocus
                    type="text"
                    placeholder="Qual é a tarefa?"
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    onBlur={() => !newItemTitle && setActiveList(null)}
                    className={`w-full ${t.inputBox} border text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                  />
                </form>
              ) : (
                <button 
                  onClick={() => setActiveList('tarefas')}
                  className={`flex items-center gap-2 text-sm ${t.textMuted} hover:${t.textTitle} py-2 border border-dashed ${t.borderT} rounded-lg justify-center ${t.btnAction} transition-colors`}
                >
                  <Plus className="w-4 h-4" /> Adicionar tarefa
                </button>
              )}

              <div className="flex flex-col gap-6">
                {Object.entries(tarefasAgrupadas).map(([grupo, lista]) => {
                  const pendentes = lista.filter(t => !t.completed);
                  if (pendentes.length === 0) return null;
                  return (
                    <div key={grupo}>
                      <h3 className={`text-xs font-semibold ${t.textSoft} mb-2`}>{grupo}</h3>
                      <div className="flex flex-col gap-2">
                        {pendentes.map(tarefa => <ItemCard key={tarefa.id} item={tarefa} {...sharedProps} />)}
                      </div>
                    </div>
                  );
                })}

                {tarefas.filter(t => t.completed).length > 0 && (
                  <div className="mt-2">
                    <h3 className={`text-xs font-semibold ${t.textSoft} uppercase tracking-wider mb-2`}>Concluídas ({tarefas.filter(t => t.completed).length})</h3>
                    <div className="flex flex-col gap-2">
                      {tarefas.filter(t => t.completed).map(tarefa => <ItemCard key={tarefa.id} item={tarefa} {...sharedProps} />)}
                    </div>
                  </div>
                )}
              </div>
            </section>


            {/* Coluna 3: Projetos */}
            <section className={`${t.cardGroup} rounded-xl p-4 border flex flex-col gap-4`}>
              <div className="flex items-center justify-between mb-2">
                <h2 className={`text-base font-semibold ${t.textTitle} flex items-center gap-2`}>
                  Projetos Específicos
                  <span className="text-xs bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30 py-0.5 px-2 rounded-full">{projetos.filter(p => !p.completed).length}</span>
                </h2>
              </div>

               {activeList === 'projetos' ? (
                <form onSubmit={(e) => handleAddItem(e, 'projetos', globalProjects[0] || 'Geral')} className="mb-2">
                  <input
                    autoFocus
                    type="text"
                    placeholder="Novo item de projeto..."
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    onBlur={() => !newItemTitle && setActiveList(null)}
                    className={`w-full ${t.inputBox} border text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                  />
                </form>
              ) : (
                <button 
                  onClick={() => setActiveList('projetos')}
                  className={`flex items-center gap-2 text-sm ${t.textMuted} hover:${t.textTitle} py-2 border border-dashed ${t.borderT} rounded-lg justify-center ${t.btnAction} transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                  disabled={globalProjects.length === 0}
                  title={globalProjects.length === 0 ? "Peça ao Admin para criar categorias de projetos primeiro" : ""}
                >
                  <Plus className="w-4 h-4" /> Adicionar ao projeto
                </button>
              )}

              <div className="flex flex-col gap-4">
                 {Object.entries(projetosAgrupados).map(([projetoNome, lista]) => {
                   const pendentes = lista.filter(p => !p.completed);
                   if (pendentes.length === 0) return null;
                   return (
                     <div key={projetoNome} className={`${t.card} border rounded-lg overflow-hidden`}>
                       <div className={`${t.badgeSubtask} px-3 py-2 border-b flex items-center gap-2`}>
                          <Folder className="w-4 h-4 text-blue-500" />
                          <h3 className={`text-sm font-medium ${t.textTitle}`}>{projetoNome}</h3>
                       </div>
                       <div className={`p-2 flex flex-col gap-2 ${isDarkMode ? 'bg-gray-800/30' : 'bg-gray-50'}`}>
                         {pendentes.map(item => <ItemCard key={item.id} item={item} {...sharedProps} />)}
                       </div>
                     </div>
                   );
                 })}

                {projetos.filter(p => p.completed).length > 0 && (
                  <div className="mt-4">
                    <h3 className={`text-xs font-semibold ${t.textSoft} uppercase tracking-wider mb-2`}>Concluídas ({projetos.filter(p => p.completed).length})</h3>
                    <div className="flex flex-col gap-2">
                      {projetos.filter(p => p.completed).map(item => <ItemCard key={item.id} item={item} {...sharedProps} />)}
                    </div>
                  </div>
                )}
              </div>
            </section>

          </div>
        </main>
      )}

    </div>
  );
}