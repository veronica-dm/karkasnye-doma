const params = new URLSearchParams(location.search);
const filters = document.querySelector('.filters');
const selected = {};
for (const name of ['floors','size','budget']) {
  const option = [...filters.elements[name]].find(input => input.value && input.value === params.get(name));
  if (!option) continue;
  option.checked = true;
  option.closest('details').querySelector('summary span').textContent = option.closest('label').textContent;
  selected[name] = option.value;
}
if (Object.keys(selected).length) {
  const projects = JSON.parse(document.querySelector('#catalog-data').textContent);
  const matches = projects.filter(h => (!selected.floors || h.floors === Number(selected.floors)) &&
    (!selected.size || h.size === selected.size) && (!selected.budget || h.priceFrom <= Number(selected.budget)));
  const ids = new Set(matches.map(h => h.id));
  document.querySelectorAll('.cards article').forEach(card => {
    if (!ids.has(Number(card.querySelector('[data-gallery]').dataset.gallery))) card.remove();
  });
  document.querySelector('.result-count').textContent = 'Найдено: '+matches.length;
  const clear = document.createElement('a');
  clear.href = location.pathname;
  clear.className = 'outline';
  clear.textContent = 'Сбросить фильтры';
  filters.append(clear);
  if (!matches.length) {
    const empty = document.createElement('h2');
    empty.textContent = 'С такими параметрами домов пока нет';
    filters.after(empty);
  }
}
