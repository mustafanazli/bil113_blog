const normalize = (text) => String(text).toLocaleLowerCase('tr-TR');

function fillOptions(select, values) {
  for (const value of values) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.append(option);
  }
}

function uniqueSorted(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, 'tr'));
}

function initSearch(posts) {
  const form = document.getElementById('filters');
  const input = document.getElementById('search-input');
  const categorySelect = document.getElementById('category-select');
  const tagSelect = document.getElementById('tag-select');
  const list = document.getElementById('post-list');
  const count = document.getElementById('result-count');

  fillOptions(categorySelect, uniqueSorted(posts.map((p) => p.category)));
  fillOptions(tagSelect, uniqueSorted(posts.flatMap((p) => p.tags || [])));

  function update() {
    const query = normalize(input.value.trim());
    const category = categorySelect.value;
    const tag = tagSelect.value;

    const results = posts.filter((post) => {
      if (category && post.category !== category) return false;
      if (tag && !(post.tags || []).includes(tag)) return false;
      if (!query) return true;
      const haystack = [post.title, post.excerpt, ...(post.tags || [])].map(normalize).join(' ');
      return haystack.includes(query);
    });

    renderList(list, results, postCard, 'Sonuç bulunamadı.');
    count.textContent = `${results.length} yazı gösteriliyor`;
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  input.addEventListener('input', update);
  categorySelect.addEventListener('change', update);
  tagSelect.addEventListener('change', update);
  update();
}
