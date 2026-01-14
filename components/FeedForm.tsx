import React, { useMemo, useState } from 'react';
import { RationItem, Nutrients, FeedIngredient } from '../types';
import { Calculator, Settings, X, Save, Trash2, PlusCircle, ListFilter } from 'lucide-react';

interface FeedFormProps {
  concentrateMix: RationItem[];
  setConcentrateMix: (items: RationItem[]) => void;
  concentrateFedAmount: string;
  setConcentrateFedAmount: (s: string) => void;
  forages: RationItem[];
  setForages: (items: RationItem[]) => void;
  mixAnalysis: Nutrients;
  ingredients: FeedIngredient[];
  onAddNewIngredient: (data: Omit<FeedIngredient, 'id'>) => void;
  onDeleteIngredient: (id: string) => void;
  visibleIngredientIds: string[];
  setVisibleIngredientIds: (ids: string[]) => void;
  mixBasis: 'asFed' | 'dm';
  setMixBasis: (basis: 'asFed' | 'dm') => void;
}

// Type definition for the form state, ensuring all inputs are handled as strings.
type NewIngredientFormState = {
    [K in keyof Omit<FeedIngredient, 'id' | 'type'>]: string;
} & { type: 'concentrate' | 'forage' };

// Initial state for the "Add Ingredient" form, using strings for all fields.
const initialNewIngredientFormState: NewIngredientFormState = {
    name: '',
    type: 'concentrate',
    dm: '', me: '', cp: '', ca: '', p: '',
    starch: '', sugar: '', ndf: '', adf: '',
    defaultPrice: ''
};

const IngredientVisibilityModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    ingredients: FeedIngredient[];
    visibleIds: string[];
    setVisibleIds: (ids: string[]) => void;
}> = ({ isOpen, onClose, ingredients, visibleIds, setVisibleIds }) => {
    if (!isOpen) return null;

    const allConcentrates = ingredients.filter(i => i.type === 'concentrate');
    const allForages = ingredients.filter(i => i.type === 'forage');

    const handleToggle = (id: string) => {
        const newVisibleIds = visibleIds.includes(id)
            ? visibleIds.filter(vid => vid !== id)
            : [...visibleIds, id];
        setVisibleIds(newVisibleIds);
    };

    const handleSelectAll = (type: 'concentrate' | 'forage') => {
        const idsToSelect = ingredients.filter(i => i.type === type).map(i => i.id);
        setVisibleIds(Array.from(new Set([...visibleIds, ...idsToSelect])));
    };

    const handleDeselectAll = (type: 'concentrate' | 'forage') => {
        const idsToDeselect = ingredients.filter(i => i.type === type).map(i => i.id);
        setVisibleIds(visibleIds.filter(id => !idsToDeselect.includes(id)));
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-full overflow-y-auto animate-fade-in">
                <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                    <h3 className="text-lg font-bold text-slate-800">إدارة عرض المواد العلفية</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-red-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Concentrates */}
                    <div>
                        <h4 className="font-bold text-slate-700 mb-3">المركزات</h4>
                        <div className="flex items-center gap-2 mb-3">
                            <button onClick={() => handleSelectAll('concentrate')} className="text-xs text-emerald-600 hover:underline">تحديد الكل</button>
                            <span className="text-slate-300">|</span>
                            <button onClick={() => handleDeselectAll('concentrate')} className="text-xs text-red-600 hover:underline">إلغاء تحديد الكل</button>
                        </div>
                        <div className="space-y-2 max-h-64 overflow-y-auto border p-2 rounded-md">
                            {allConcentrates.map(ing => (
                                <label key={ing.id} className="flex items-center gap-2 p-2 rounded hover:bg-slate-50 cursor-pointer">
                                    <input type="checkbox" checked={visibleIds.includes(ing.id)} onChange={() => handleToggle(ing.id)} className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500" />
                                    <span>{ing.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    {/* Forages */}
                    <div>
                        <h4 className="font-bold text-slate-700 mb-3">الأعلاف المالئة</h4>
                         <div className="flex items-center gap-2 mb-3">
                            <button onClick={() => handleSelectAll('forage')} className="text-xs text-emerald-600 hover:underline">تحديد الكل</button>
                            <span className="text-slate-300">|</span>
                            <button onClick={() => handleDeselectAll('forage')} className="text-xs text-red-600 hover:underline">إلغاء تحديد الكل</button>
                        </div>
                        <div className="space-y-2 max-h-64 overflow-y-auto border p-2 rounded-md">
                             {allForages.map(ing => (
                                <label key={ing.id} className="flex items-center gap-2 p-2 rounded hover:bg-slate-50 cursor-pointer">
                                    <input type="checkbox" checked={visibleIds.includes(ing.id)} onChange={() => handleToggle(ing.id)} className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500" />
                                    <span>{ing.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
                 <div className="px-6 py-4 bg-slate-50 border-t flex justify-end gap-3 sticky bottom-0 z-10">
                    <button onClick={onClose} className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                        إغلاق
                    </button>
                </div>
            </div>
        </div>
    );
};

const FeedForm: React.FC<FeedFormProps> = ({
  concentrateMix,
  setConcentrateMix,
  concentrateFedAmount,
  setConcentrateFedAmount,
  forages,
  setForages,
  mixAnalysis,
  ingredients,
  onAddNewIngredient,
  onDeleteIngredient,
  visibleIngredientIds,
  setVisibleIngredientIds,
  mixBasis,
  setMixBasis
}) => {

  const [editingIngredient, setEditingIngredient] = useState<FeedIngredient | null>(null);
  const [modalFormState, setModalFormState] = useState<Record<string, string>>({});
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newIngredientFormState, setNewIngredientFormState] = useState(initialNewIngredientFormState);
  
  const [isVisibilityModalOpen, setIsVisibilityModalOpen] = useState(false);

  const concentrateOptions = ingredients.filter(f => f.type === 'concentrate' && visibleIngredientIds.includes(f.id));
  const forageOptions = ingredients.filter(f => f.type === 'forage' && visibleIngredientIds.includes(f.id));
  
  const totalMixPercentage = useMemo(() => 
    concentrateMix.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0), [concentrateMix]);

  const handleBasisChange = (newBasis: 'asFed' | 'dm') => {
    if (mixBasis === newBasis || concentrateMix.length === 0) {
      setMixBasis(newBasis);
      return;
    }

    const currentTotalParts = totalMixPercentage;
    let convertedMix: RationItem[] = [];

    if (newBasis === 'dm') { // Convert from As Fed to Dry Matter
      const totalDMInMix = concentrateMix.reduce((acc, item) => {
        const ingredient = ingredients.find(i => i.id === item.ingredientId);
        if (!ingredient) return acc;
        return acc + ((parseFloat(item.amount) || 0) * (ingredient.dm / 100));
      }, 0);

      if (totalDMInMix > 0) {
        convertedMix = concentrateMix.map(item => {
          const ingredient = ingredients.find(i => i.id === item.ingredientId);
          if (!ingredient) return { ...item, amount: '0' };
          
          const asFedAmount = parseFloat(item.amount) || 0;
          const dmAmount = asFedAmount * (ingredient.dm / 100);
          const newAmount = (dmAmount / totalDMInMix) * currentTotalParts;
          
          return { ...item, amount: newAmount.toFixed(3) };
        });
      }

    } else { // Convert from Dry Matter to As Fed
      const totalAsFedInMix = concentrateMix.reduce((acc, item) => {
        const ingredient = ingredients.find(i => i.id === item.ingredientId);
        if (!ingredient || ingredient.dm === 0) return acc;
        return acc + ((parseFloat(item.amount) || 0) / (ingredient.dm / 100));
      }, 0);

      if (totalAsFedInMix > 0) {
        convertedMix = concentrateMix.map(item => {
          const ingredient = ingredients.find(i => i.id === item.ingredientId);
          if (!ingredient || ingredient.dm === 0) return { ...item, amount: '0' };
          
          const dmAmount = parseFloat(item.amount) || 0;
          const asFedAmount = dmAmount / (ingredient.dm / 100);
          const newAmount = (asFedAmount / totalAsFedInMix) * currentTotalParts;

          return { ...item, amount: newAmount.toFixed(3) };
        });
      }
    }
    
    setConcentrateMix(convertedMix);
    setMixBasis(newBasis);
  };

  const updateMixItem = (id: string, amount: string) => {
    // Only allow valid decimal patterns
    if (amount !== '' && !/^\d*\.?\d*$/.test(amount)) return;

    const existing = concentrateMix.find(i => i.ingredientId === id);

    if (amount === '') {
      // If the input is cleared, remove the item
      if (existing) {
        setConcentrateMix(concentrateMix.filter(i => i.ingredientId !== id));
      }
      return;
    }

    if (existing) {
      // If item exists, update its amount
      setConcentrateMix(concentrateMix.map(i => i.ingredientId === id ? { ...i, amount } : i));
    } else {
      // If it's a new item, add it to the mix
      setConcentrateMix([...concentrateMix, { ingredientId: id, amount, isPercentage: true }]);
    }
  };

  const updateForageItem = (id: string, amount: string) => {
    // Only allow valid decimal patterns
    if (amount !== '' && !/^\d*\.?\d*$/.test(amount)) return;

    const existing = forages.find(i => i.ingredientId === id);

    if (amount === '') {
      // If the input is cleared, remove the item
      if (existing) {
        setForages(forages.filter(i => i.ingredientId !== id));
      }
      return;
    }

    if (existing) {
      // If item exists, update its amount
      setForages(forages.map(i => i.ingredientId === id ? { ...i, amount } : i));
    } else {
      // If it's a new item, add it to the mix
      setForages([...forages, { ingredientId: id, amount }]);
    }
  };

  const mixPricePerKg = useMemo(() => {
    if (totalMixPercentage === 0) return 0;
    
    let totalCost = 0;
    let totalWeight = 0;
    const totalMixParts = concentrateMix.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);

    if (mixBasis === 'asFed') {
        totalWeight = totalMixParts;
        totalCost = concentrateMix.reduce((acc, item) => {
            const ingredient = ingredients.find(i => i.id === item.ingredientId);
            return acc + ((parseFloat(item.amount) || 0) * (ingredient?.defaultPrice || 0));
        }, 0);
    } else { // DM basis
        let totalAsFedWeight = 0;
        concentrateMix.forEach(item => {
            const ingredient = ingredients.find(i => i.id === item.ingredientId);
            if(ingredient && ingredient.dm > 0) {
                const asFedAmount = (parseFloat(item.amount) || 0) / (ingredient.dm / 100);
                totalAsFedWeight += asFedAmount;
                totalCost += asFedAmount * (ingredient.defaultPrice || 0);
            }
        });
        totalWeight = totalAsFedWeight;
    }

    return totalWeight > 0 ? totalCost / totalWeight : 0;
  }, [concentrateMix, ingredients, totalMixPercentage, mixBasis]);

  const handleEditIngredient = (ingredientId: string) => {
    const ingredient = ingredients.find(i => i.id === ingredientId);
    if (ingredient) {
      setEditingIngredient(ingredient);
      
      const formState: Record<string, string> = {};
      // Initialize all numeric fields to empty string for override, but keep name.
      for (const key in ingredient) {
          if (key === 'name') {
              formState[key] = String(ingredient[key]);
          } else if (key !== 'id' && key !== 'type') {
              formState[key] = '';
          }
      }
      setModalFormState(formState);
      setIsEditModalOpen(true);
    }
  };
  
  const handleSaveIngredient = () => {
    // This function is currently not connected as edit logic needs lifting up too.
    // For now, it remains as a local placeholder. To fully enable, lift setIngredients up.
    if (editingIngredient) {
      console.warn("Save ingredient is not fully implemented after refactor.");
      handleCloseEditModal();
    }
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingIngredient(null);
    setModalFormState({});
  };
  
  const handleFedAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      if (value === '' || /^\d*\.?\d*$/.test(value)) {
        setConcentrateFedAmount(value);
      }
  }

  const handleEditModalInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setModalFormState(prev => ({...prev, [name]: value }));
  };
  
  // Handlers for Add Ingredient Modal
  const handleOpenAddModal = () => setIsAddModalOpen(true);
  const handleCloseAddModal = () => {
      setIsAddModalOpen(false);
      setNewIngredientFormState(initialNewIngredientFormState);
  };

  const handleNewIngredientChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumericField = name !== 'name' && name !== 'type';

    if (isNumericField) {
      // Allow only valid decimal patterns
      if (value === '' || /^\d*\.?\d*$/.test(value)) {
        setNewIngredientFormState(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setNewIngredientFormState(prev => ({ ...prev, [name]: value as 'concentrate' | 'forage' }));
    }
  };

  const handleAddNewIngredient = () => {
    if (!newIngredientFormState.name.trim()) {
        alert("يرجى إدخال اسم المادة العلفية.");
        return;
    }
    const dataToSubmit: Omit<FeedIngredient, 'id'> = {
        name: newIngredientFormState.name.trim(),
        type: newIngredientFormState.type,
        dm: Number(newIngredientFormState.dm) || 0,
        me: Number(newIngredientFormState.me) || 0,
        cp: Number(newIngredientFormState.cp) || 0,
        ca: Number(newIngredientFormState.ca) || 0,
        p: Number(newIngredientFormState.p) || 0,
        starch: Number(newIngredientFormState.starch) || 0,
        sugar: Number(newIngredientFormState.sugar) || 0,
        ndf: Number(newIngredientFormState.ndf) || 0,
        adf: Number(newIngredientFormState.adf) || 0,
        defaultPrice: Number(newIngredientFormState.defaultPrice) || 0,
    };
    onAddNewIngredient(dataToSubmit);
    handleCloseAddModal();
  };

  return (
    <div className="space-y-8">
      {/* Concentrate Mix Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md border border-slate-200">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <h2 className="text-xl font-bold text-slate-800">1. تركيب الخلطة المركزة ({mixBasis === 'asFed' ? 'طازجة' : 'جافة'})</h2>
            <div className="flex items-center gap-2">
                 <button
                    onClick={() => setIsVisibilityModalOpen(true)}
                    className="flex items-center gap-2 bg-slate-500 hover:bg-slate-600 text-white px-3 py-2 rounded-lg text-sm transition-colors shadow-sm"
                    title="إدارة عرض المواد العلفية"
                >
                    <ListFilter className="w-4 h-4" />
                    <span>إدارة العرض</span>
                </button>
                <button
                    onClick={handleOpenAddModal}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-sm transition-colors shadow-sm"
                >
                    <PlusCircle className="w-4 h-4" />
                    <span>إضافة مادة</span>
                </button>
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
                <button onClick={() => handleBasisChange('asFed')} className={`px-4 py-2 text-sm font-medium rounded-md flex-1 text-center transition-colors ${mixBasis === 'asFed' ? 'bg-white text-emerald-700 shadow' : 'text-slate-600 hover:bg-slate-200'}`}>
                    المادة الطازجة (As Fed)
                </button>
                <button onClick={() => handleBasisChange('dm')} className={`px-4 py-2 text-sm font-medium rounded-md flex-1 text-center transition-colors ${mixBasis === 'dm' ? 'bg-white text-emerald-700 shadow' : 'text-slate-600 hover:bg-slate-200'}`}>
                    المادة الجافة (Dry Matter)
                </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-sm text-right">
              <thead className="text-xs text-slate-700 uppercase bg-slate-100 sticky top-0">
                <tr>
                  <th className="px-4 py-3 rounded-r-lg">المادة العلفية</th>
                  <th className="px-4 py-3">الكمية ({mixBasis === 'asFed' ? 'كغ طازج' : 'كغ جاف'})</th>
                  <th className="px-4 py-3 rounded-l-lg text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {concentrateOptions.map(ing => (
                  <tr key={ing.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-2 font-medium text-slate-800">{ing.name}</td>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        lang="en"
                        value={concentrateMix.find(i => i.ingredientId === ing.id)?.amount || ''}
                        onChange={(e) => updateMixItem(ing.id, e.target.value)}
                        placeholder="0"
                        className="w-24 p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:outline-none ltr text-center"
                      />
                    </td>
                    <td className="px-4 py-2 text-center">
                       <div className="flex items-center justify-center gap-2">
                         <button onClick={() => handleEditIngredient(ing.id)} className="text-slate-400 hover:text-emerald-600 p-1" title="تعديل خصائص المادة">
                            <Settings className="w-4 h-4" />
                         </button>
                         <button onClick={() => onDeleteIngredient(ing.id)} className="text-slate-400 hover:text-red-600 p-1" title="حذف المادة">
                            <Trash2 className="w-4 h-4" />
                         </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
               <tfoot className="sticky bottom-0 bg-slate-200 font-bold">
                  <tr>
                    <td className={`px-4 py-3 rounded-r-lg ${Math.abs(totalMixPercentage - 100) > 0.1 ? 'text-red-600' : 'text-slate-800'}`}>
                        المجموع ({mixBasis === 'asFed' ? 'طازج' : 'جاف'})
                    </td>
                    <td className={`px-4 py-3 ltr text-right ${Math.abs(totalMixPercentage - 100) > 0.1 ? 'text-red-600' : 'text-slate-800'}`}>
                        {totalMixPercentage.toFixed(2)} %
                    </td>
                    <td className="px-4 py-3 rounded-l-lg"></td>
                  </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Mix Analysis & Fed Amount */}
        <div className="space-y-6">
            <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200">
                <h3 className="text-lg font-bold text-emerald-800 mb-4 flex items-center gap-2">
                    <Calculator />
                    <span>تحليل الخلطة (لكل كغ طازج)</span>
                </h3>
                <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                    <div className="font-medium text-slate-600 self-center">الطاقة (ME):</div>
                    <div className="font-bold text-emerald-700 ltr text-right">
                      <div>{mixAnalysis.me.toFixed(2)} <span className="text-xs">Mcal/kg</span></div>
                      <div className="text-xs font-normal text-slate-500">({(mixAnalysis.me * 4.184).toFixed(2)} MJ/kg)</div>
                    </div>

                    <div className="font-medium text-slate-600">البروتين (CP):</div>
                    <div className="font-bold text-blue-700 ltr text-right">{(mixAnalysis.cp / 10).toFixed(1)} <span className="text-xs">%</span></div>
                    
                    <div className="font-medium text-slate-600">الكالسيوم (Ca):</div>
                    <div className="font-bold text-orange-700 ltr text-right">{(mixAnalysis.ca / 10).toFixed(2)} <span className="text-xs">%</span></div>
                    
                    <div className="font-medium text-slate-600">الفوسفور (P):</div>
                    <div className="font-bold text-purple-700 ltr text-right">{(mixAnalysis.p / 10).toFixed(2)} <span className="text-xs">%</span></div>

                    <div className="col-span-2 border-t my-1 border-emerald-200"></div>

                    <div className="font-medium text-slate-600">النشاء (Starch):</div>
                    <div className="font-bold text-yellow-700 ltr text-right">{(mixAnalysis.starch / 10).toFixed(1)} <span className="text-xs">%</span></div>

                    <div className="font-medium text-slate-600">السكر (Sugar):</div>
                    <div className="font-bold text-pink-700 ltr text-right">{(mixAnalysis.sugar / 10).toFixed(1)} <span className="text-xs">%</span></div>
                    
                    <div className="font-medium text-slate-600">NDF:</div>
                    <div className="font-bold text-teal-700 ltr text-right">{(mixAnalysis.ndf / 10).toFixed(1)} <span className="text-xs">%</span></div>
                    
                    <div className="font-medium text-slate-600">ADF:</div>
                    <div className="font-bold text-cyan-700 ltr text-right">{(mixAnalysis.adf / 10).toFixed(1)} <span className="text-xs">%</span></div>
                    
                    <div className="font-medium text-slate-600 col-span-2 border-t pt-2 mt-1">السعر التقديري:</div>
                    <div className="font-bold text-slate-800 ltr text-right col-span-2">{mixPricePerKg.toFixed(2)} <span className="text-xs">/كغ طازج</span></div>
                </div>
            </div>
             <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4">2. كمية المركز المقدمة يومياً</h3>
                <label className="block text-sm font-medium text-slate-700 mb-2">الكمية (كغ طازج / يوميا)</label>
                <input
                    type="text"
                    inputMode="decimal"
                    lang="en"
                    value={concentrateFedAmount}
                    onChange={handleFedAmountChange}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none ltr text-center"
                />
            </div>
        </div>
      </div>

      {/* Forage Section */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-4">3. إضافة الأعلاف المالئة (على أساس المادة الطازجة As Fed)</h2>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
                <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                    <tr>
                        <th className="px-4 py-3 rounded-r-lg">المادة العلفية</th>
                        <th className="px-4 py-3">الكمية (كغ/يومياً)</th>
                        <th className="px-4 py-3 rounded-l-lg text-center">إجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {forageOptions.map(ing => (
                        <tr key={ing.id} className="border-b hover:bg-slate-50">
                            <td className="px-4 py-2 font-medium text-slate-800">{ing.name}</td>
                            <td className="px-4 py-2">
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    lang="en"
                                    value={forages.find(i => i.ingredientId === ing.id)?.amount || ''}
                                    onChange={(e) => updateForageItem(ing.id, e.target.value)}
                                    placeholder="0"
                                    className="w-24 p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:outline-none ltr text-center"
                                />
                            </td>
                            <td className="px-4 py-2 text-center">
                                <div className="flex items-center justify-center gap-2">
                                    <button onClick={() => handleEditIngredient(ing.id)} className="text-slate-400 hover:text-emerald-600 p-1" title="تعديل خصائص المادة">
                                        <Settings className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => onDeleteIngredient(ing.id)} className="text-slate-400 hover:text-red-600 p-1" title="حذف المادة">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

      {/* Edit Ingredient Modal */}
      {isEditModalOpen && editingIngredient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-full overflow-y-auto animate-fade-in">
                <div className="p-6 border-b flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800">تعديل المادة العلفية: {editingIngredient.name}</h3>
                    <button onClick={handleCloseEditModal} className="text-slate-400 hover:text-red-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.keys(editingIngredient).map(key => {
                            if (key === 'id' || key === 'type') return null;
                            const label = { name: 'الاسم', dm: 'المادة الجافة (%)', me: 'الطاقة (Mcal/kg DM)', cp: 'البروتين الخام (%)', ca: 'الكالسيوم (%)', p: 'الفوسفور (%)', starch: 'النشاء (%)', sugar: 'السكر (%)', ndf: 'NDF (%)', adf: 'ADF (%)', defaultPrice: 'السعر (للكغ)' }[key] || key;
                            return (
                                <div key={key}>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
                                    <input
                                        type={'text'}
                                        inputMode={key === 'name' ? 'text' : 'decimal'}
                                        lang="en"
                                        name={key}
                                        value={modalFormState[key] || ''}
                                        onChange={handleEditModalInputChange}
                                        className={`w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:outline-none ${key === 'name' ? 'text-right' : 'ltr text-center'}`}
                                        placeholder={key === 'name' ? '' : editingIngredient[key as keyof FeedIngredient].toString()}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="px-6 py-4 bg-slate-50 border-t flex justify-end gap-3">
                    <button onClick={handleCloseEditModal} className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300">
                        إلغاء
                    </button>
                    <button onClick={handleSaveIngredient} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-1">
                        <Save className="w-4 h-4" />
                        حفظ التعديلات
                    </button>
                </div>
            </div>
        </div>
      )}
      
      {/* Add Ingredient Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-full overflow-y-auto animate-fade-in">
                <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                    <h3 className="text-lg font-bold text-slate-800">إضافة مادة علفية جديدة</h3>
                    <button onClick={handleCloseAddModal} className="text-slate-400 hover:text-red-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.keys(initialNewIngredientFormState).map(key => {
                            const label = { name: 'الاسم', type: 'النوع', dm: 'المادة الجافة (%)', me: 'الطاقة (Mcal/kg DM)', cp: 'البروتين الخام (%)', ca: 'الكالسيوم (%)', p: 'الفوسفور (%)', starch: 'النشاء (%)', sugar: 'السكر (%)', ndf: 'NDF (%)', adf: 'ADF (%)', defaultPrice: 'السعر (للكغ)' }[key] || key;
                            
                            if (key === 'type') {
                                return (
                                    <div key={key}>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
                                        <select
                                            name={key}
                                            value={newIngredientFormState[key]}
                                            onChange={handleNewIngredientChange}
                                            className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                                        >
                                            <option value="concentrate">مركز</option>
                                            <option value="forage">مالئ</option>
                                        </select>
                                    </div>
                                )
                            }

                            return (
                                <div key={key}>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
                                    <input
                                        type={'text'}
                                        inputMode={key === 'name' ? 'text' : 'decimal'}
                                        lang="en"
                                        name={key}
                                        value={newIngredientFormState[key as keyof NewIngredientFormState]}
                                        onChange={handleNewIngredientChange}
                                        className={`w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:outline-none ${key === 'name' ? 'text-right' : 'ltr text-center'}`}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="px-6 py-4 bg-slate-50 border-t flex justify-end gap-3 sticky bottom-0 z-10">
                    <button onClick={handleCloseAddModal} className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300">
                        إلغاء
                    </button>
                    <button onClick={handleAddNewIngredient} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-1">
                        <Save className="w-4 h-4" />
                        حفظ المادة
                    </button>
                </div>
            </div>
        </div>
      )}
      
      <IngredientVisibilityModal
        isOpen={isVisibilityModalOpen}
        onClose={() => setIsVisibilityModalOpen(false)}
        ingredients={ingredients}
        visibleIds={visibleIngredientIds}
        setVisibleIds={setVisibleIngredientIds}
      />
    </div>
  );
};

export default FeedForm;