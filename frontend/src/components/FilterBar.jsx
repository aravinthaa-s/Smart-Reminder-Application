import './FilterBar.css';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'pending', label: 'Pending' },
];

const FilterBar = ({ activeFilter, onFilterChange, counts }) => {
  return (
    <div className="filter-bar">
      {FILTERS.map((f) => (
        <button
          key={f.key}
          className={`filter-btn ${activeFilter === f.key ? 'active' : ''}`}
          onClick={() => onFilterChange(f.key)}
        >
          {f.label}
          {counts[f.key] !== undefined && (
            <span className="filter-count">{counts[f.key]}</span>
          )}
        </button>
      ))}
    </div>
  );
};

export default FilterBar;
