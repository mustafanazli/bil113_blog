const LOAD_ERROR = 'İçerik yüklenemedi. Lütfen sayfayı yenileyin.';

function showError(container, error) {
  console.error(error);
  container.replaceChildren(notice(LOAD_ERROR, true));
}

async function initHome() {
  const postsEl = document.getElementById('latest-posts');
  const projectsEl = document.getElementById('featured-projects');

  getPosts()
    .then((posts) => renderList(postsEl, posts.slice(0, 3), postCard, 'Henüz yazı yok.'))
    .catch((error) => showError(postsEl, error));

  getProjects()
    .then((projects) => renderList(projectsEl, projects.filter((p) => p.featured), projectCard, 'Henüz proje yok.'))
    .catch((error) => showError(projectsEl, error));
}

async function initBlog() {
  try {
    initSearch(await getPosts());
  } catch (error) {
    showError(document.getElementById('post-list'), error);
  }
}

async function initPost() {
  const root = document.getElementById('post-root');
  const id = new URLSearchParams(location.search).get('id');

  let post = null;
  try {
    post = id ? await getPostById(id) : null;
  } catch (error) {
    showError(root, error);
    return;
  }

  if (!post) {
    document.title = 'Yazı bulunamadı | Mustafa Nazlı';
    const wrap = document.createElement('div');
    wrap.className = 'center';
    const code = document.createElement('p');
    code.className = 'big-code';
    code.setAttribute('aria-hidden', 'true');
    code.textContent = '404';
    const title = document.createElement('h1');
    title.className = 'page-title';
    title.textContent = 'Yazı bulunamadı';
    const text = document.createElement('p');
    text.className = 'lead';
    text.textContent = 'Aradığınız yazı kaldırılmış ya da adresi yanlış olabilir.';
    const back = document.createElement('a');
    back.className = 'btn btn-primary';
    back.href = 'blog.html';
    back.textContent = 'Tüm yazılara dön';
    wrap.append(code, title, text, back);
    root.replaceChildren(wrap);
    return;
  }

  document.title = `${post.title} | Mustafa Nazlı`;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = post.excerpt;
  root.replaceChildren(postDetail(post));
}

async function initProjects() {
  const list = document.getElementById('project-list');
  try {
    renderList(list, await getProjects(), projectCard, 'Henüz proje yok.');
  } catch (error) {
    showError(list, error);
  }
}

function initBackToTop() {
  const button = document.querySelector('.back-to-top');
  if (!button) return;
  button.hidden = false;
  const update = () => button.classList.toggle('is-visible', window.scrollY > 400);
  window.addEventListener('scroll', update, { passive: true });
  update();
  button.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    document.getElementById('main').focus({ preventScroll: true });
  });
}

const pages = {
  home: initHome,
  blog: initBlog,
  post: initPost,
  projects: initProjects,
};

initNav();
initBackToTop();
for (const node of document.querySelectorAll('[data-year]')) node.textContent = new Date().getFullYear();
const init = pages[document.body.dataset.page];
if (init) init();
