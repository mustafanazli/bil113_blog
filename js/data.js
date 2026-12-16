function loadData(name) {
  const data = window[name];
  if (!Array.isArray(data)) {
    return Promise.reject(new Error(`${name} verisi yüklenemedi`));
  }
  return Promise.resolve(data);
}

async function getPosts() {
  const posts = await loadData('BLOG_POSTS');
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}

async function getProjects() {
  return loadData('BLOG_PROJECTS');
}

async function getPostById(id) {
  const posts = await getPosts();
  return posts.find((post) => post.id === id) || null;
}
