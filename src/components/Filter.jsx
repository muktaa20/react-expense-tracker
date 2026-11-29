import { getCategoryNames } from "../utils/constants.js";

// Type, category and tag dropdowns, month picker, search box and "Clear" button
function Filter({ filter, onChange, onClear, allTags = [] }) {
  function handleChange(e) {
    onChange({ ...filter, [e.target.name]: e.target.value });
  }

  const isFiltered =
    filter.type !== "All" ||
    filter.category !== "All" ||
    filter.tag !== "All" ||
    filter.month !== "" ||
    filter.search !== "";

  return (
    <div className="filters">
      <select name="type" value={filter.type} onChange={handleChange} aria-label="Filter by type">
        <option value="All">All Types</option>
        <option value="expense">Expenses</option>
        <option value="income">Income</option>
      </select>

      <select
        name="category"
        value={filter.category}
        onChange={handleChange}
        aria-label="Filter by category"
      >
        <option value="All">All Categories</option>
        {getCategoryNames().map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>

      <select name="tag" value={filter.tag} onChange={handleChange} aria-label="Filter by tag">
        <option value="All">All Tags</option>
        {allTags.map((tag) => (
          <option key={tag} value={tag}>
            # {tag}
          </option>
        ))}
      </select>

      {/* Empty month = all months */}
      <input
        name="month"
        type="month"
        value={filter.month}
        onChange={handleChange}
        aria-label="Filter by month"
      />

      <input
        name="search"
        placeholder="Search title or note..."
        value={filter.search}
        onChange={handleChange}
        aria-label="Search"
      />

      <button className="btn btn-outline" onClick={onClear} disabled={!isFiltered}>
        Clear filters
      </button>
    </div>
  );
}

export default Filter;
