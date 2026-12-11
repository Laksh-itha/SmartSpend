import React, { useMemo, useState } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import CategoryIcon, { AVAILABLE_ICON_NAMES } from '../components/CategoryIcon';
import { Modal, ConfirmDialog } from '../components/Modal';
import { formatINR } from '../utils/formatters';

const COLOR_SWATCHES = [
  '#4F46E5',
  '#7C3AED',
  '#059669',
  '#0EA5E9',
  '#F59E0B',
  '#EC4899',
  '#EF4444',
  '#10B981',
  '#0F766E',
  '#6366F1',
  '#D97706',
  '#334155',
];

export default function CategoriesPage() {
  const {
    categories,
    transactions,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useFinance();

  const [tab, setTab] = useState('expense');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState('#7C3AED');
  const [icon, setIcon] = useState('Tag');
  const [formError, setFormError] = useState('');

  // Compute transaction counts & totals per category
  const statsByCat = useMemo(() => {
    const map = {};
    transactions.forEach((tx) => {
      if (!map[tx.categoryId]) map[tx.categoryId] = { count: 0, total: 0 };
      map[tx.categoryId].count += 1;
      map[tx.categoryId].total += tx.amount;
    });
    return map;
  }, [transactions]);

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.type === tab),
    [categories, tab]
  );

  const openCreateModal = () => {
    setEditingCat(null);
    setName('');
    setType(tab);
    setColor('#7C3AED');
    setIcon('Tag');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setIcon(cat.icon);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Category name is required.');
      return;
    }
    if (editingCat) {
      updateCategory(editingCat.id, { name: name.trim(), type, color, icon });
    } else {
      addCategory({ name: name.trim(), type, color, icon });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="card-premium flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('expense')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === 'expense'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Expense Categories ({categories.filter((c) => c.type === 'expense').length})
          </button>
          <button
            type="button"
            onClick={() => setTab('income')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === 'income'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Income / Extra Categories ({categories.filter((c) => c.type === 'income').length})
          </button>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700 sm:text-sm"
        >
          <Plus size={16} />
          New Category
        </button>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleCategories.map((cat) => {
          const stat = statsByCat[cat.id] || { count: 0, total: 0 };
          return (
            <div
              key={cat.id}
              className="card-premium card-premium-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <CategoryIcon icon={cat.icon} color={cat.color} size={20} />
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-medium text-slate-500 capitalize">
                      {cat.type} • {stat.count} {stat.count === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(cat)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700"
                    title="Edit category"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    title="Delete category"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                <span className="font-medium text-slate-500">Total Recorded</span>
                <span className="font-display text-sm font-bold text-slate-900 tabular-nums">
                  {formatINR(stat.total)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Category Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Create Category'}
        subtitle="Customize icon, color swatch, and classification type."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Category Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Travel & Vacations"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Type</label>
            <div className="grid grid-cols-2 gap-2">
              {['expense', 'income'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`rounded-xl border py-2 text-xs font-semibold capitalize transition ${
                    type === t
                      ? 'border-violet-500 bg-violet-50 text-violet-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">Color Theme</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  className={`h-7 w-7 rounded-full transition ${
                    color === swatch ? 'ring-2 ring-slate-900 ring-offset-2' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: swatch }}
                  aria-label={`Select color ${swatch}`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">Icon</label>
            <div className="grid grid-cols-7 gap-2">
              {AVAILABLE_ICON_NAMES.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`flex items-center justify-center rounded-xl border p-2 transition ${
                    icon === ic
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <CategoryIcon icon={ic} color={color} size={16} showBadge={false} />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white hover:bg-violet-700"
            >
              {editingCat ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteCategory(deleteTarget.id)}
        title="Delete Category"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Categories currently linked to transactions cannot be deleted.`
            : ''
        }
        confirmLabel="Delete Category"
      />
    </div>
  );
}
