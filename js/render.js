const dateFormat = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatDate(iso) {
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? iso : dateFormat.format(date);
}

function readingTime(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const words = tmp.textContent.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function tagList(tags, label) {
  const list = el('ul', 'tag-list');
  list.setAttribute('aria-label', label);
  for (const tag of tags || []) list.append(el('li', 'tag', tag));
  return list;
}

function meta(post) {
  const wrap = el('p', 'meta');
  const time = el('time', '', formatDate(post.date));
  time.dateTime = post.date;
  wrap.append(time, el('span', '', post.category), el('span', '', `${readingTime(post.content)} dk okuma`));
  return wrap;
}

function postUrl(post) {
  return `post.html?id=${encodeURIComponent(post.id)}`;
}

function postCard(post) {
  const card = el('article', 'card');
  if (post.cover) {
    const img = el('img', 'card-cover');
    img.src = post.cover;
    img.alt = '';
    img.width = 800;
    img.height = 420;
    img.loading = 'lazy';
    card.append(img);
  }
  const body = el('div', 'card-body');
  const title = el('h2', 'card-title');
  const link = el('a', '', post.title);
  link.href = postUrl(post);
  title.append(link);
  body.append(title, meta(post), el('p', 'card-text', post.excerpt));
  const footer = el('div', 'card-footer');
  const more = el('a', 'btn btn-ghost', 'Devamını oku');
  more.href = postUrl(post);
  more.setAttribute('aria-label', `${post.title} yazısının devamını oku`);
  footer.append(more);
  body.append(footer);
  card.append(body);
  return card;
}

function postDetail(post) {
  const article = el('article');
  const header = el('header', 'post-header');
  header.append(el('h1', 'page-title', post.title), meta(post), tagList(post.tags, 'Etiketler'));
  article.append(header);
  if (post.cover) {
    const img = el('img', 'post-cover');
    img.src = post.cover;
    img.alt = `${post.title} kapak görseli`;
    img.width = 800;
    img.height = 420;
    article.append(img);
  }
  const content = el('div', 'prose');
  content.innerHTML = post.content;
  article.append(content);
  if (post.repo) {
    const box = el('div', 'post-repo');
    box.append(el('p', '', 'Bu projenin kaynak kodlarına GitHub üzerinden ulaşabilirsiniz.'));
    const link = el('a', 'btn btn-primary', "GitHub'da Gör");
    link.href = post.repo;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${post.title}: projeyi GitHub'da gör (yeni sekmede açılır)`);
    box.append(link);
    article.append(box);
  }
  const back = el('a', 'back-link', '← Tüm yazılar');
  back.href = 'blog.html';
  article.append(back);
  return article;
}

function projectCard(project) {
  const card = el('article', 'card');
  const body = el('div', 'card-body');
  if (project.label) body.append(el('p', 'project-label', project.label));
  const title = el('h2', 'card-title');
  if (project.post) {

    card.classList.add('card-link');
    const titleLink = el('a', '', project.name);
    titleLink.href = `post.html?id=${encodeURIComponent(project.post)}`;
    title.append(titleLink);
  } else {
    title.textContent = project.name;
  }
  body.append(title, el('p', 'card-text', project.description));
  if (project.tech && project.tech.length) body.append(tagList(project.tech, 'Kullanılan teknolojiler'));
  const footer = el('div', 'card-footer');
  if (project.post) {
    const more = el('a', 'btn btn-primary', 'Projeyi incele');
    more.href = `post.html?id=${encodeURIComponent(project.post)}`;
    more.setAttribute('aria-label', `${project.name} projesini anlatan yazıyı oku`);
    footer.append(more);
  }
  if (project.repo) {
    const link = el('a', 'btn btn-ghost', "GitHub'da Gör");
    link.href = project.repo;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${project.name} projesini GitHub'da gör (yeni sekmede açılır)`);
    footer.append(link);
  }
  body.append(footer);
  card.append(body);
  return card;
}

function notice(message, isError = false) {
  const box = el('p', isError ? 'notice error' : 'notice', message);
  if (isError) box.setAttribute('role', 'alert');
  return box;
}

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      }
    }, { threshold: 0.1 })
  : null;

function renderList(container, items, renderItem, emptyMessage) {
  container.replaceChildren();
  if (!items.length) {
    container.append(notice(emptyMessage));
    return;
  }
  const cards = items.map(renderItem);
  if (revealObserver) {
    cards.forEach((card, index) => {
      card.classList.add('reveal');
      card.style.setProperty('--i', index % 3);
      revealObserver.observe(card);
    });
  }
  container.append(...cards);
}
