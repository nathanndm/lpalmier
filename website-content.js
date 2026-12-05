(function () {
  const url = 'https://script.google.com/macros/s/AKfycbxOfwttS_W1QjTcXra52oR-Jv0byqG3Fz_xCRoyQ8WlotqdQXkRqwWWTrNNZwwlyvou/exec';
  fetch(url).then(response => {
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  }).then(data => {
    if (!data || !data.ok || !data.text || !Array.isArray(data.posts)) throw new Error('Contenu du site invalide.');
    document.querySelectorAll('[data-site-text]').forEach(element => {
      const value = data.text[element.dataset.siteText];
      if (typeof value === 'string' && value.trim()) element.textContent = value;
    });
    const container = document.getElementById('sitePosts');
    if (!container) return;
    data.posts.forEach(post => {
      if (!post || !['article', 'photo', 'video'].includes(post.type) || typeof post.title !== 'string') return;
      if (post.fileId && !/^[a-zA-Z0-9_-]+$/.test(post.fileId)) return;
      if (post.resourceKey && !/^[a-zA-Z0-9_-]+$/.test(post.resourceKey)) return;
      if (post.type !== 'article' && !post.fileId) return;
      const resourceKey = post.resourceKey ? '&resourcekey=' + encodeURIComponent(post.resourceKey) : '';
      const card = document.createElement('article');
      card.className = 'news-card';
      if (post.fileId && post.type === 'video') {
        const video = document.createElement('iframe');
        video.src = 'https://drive.google.com/file/d/' + encodeURIComponent(post.fileId) + '/preview' + (resourceKey ? '?' + resourceKey.slice(1) : '');
        video.title = post.title;
        video.loading = 'lazy';
        video.allowFullscreen = true;
        card.append(video);
      } else if (post.fileId) {
        const image = document.createElement('img');
        image.src = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(post.fileId) + '&sz=w1600' + resourceKey;
        image.alt = post.title;
        image.loading = 'lazy';
        card.append(image);
      }
      const copy = document.createElement('div');
      copy.className = 'news-card-copy';
      const title = document.createElement('h3');
      title.textContent = post.title;
      copy.append(title);
      if (post.body) {
        const body = document.createElement('p');
        body.textContent = post.body;
        copy.append(body);
      }
      if (post.type === 'article' && /^[a-zA-Z0-9_-]+$/.test(post.attachmentId || '') &&
          (!post.attachmentResourceKey || /^[a-zA-Z0-9_-]+$/.test(post.attachmentResourceKey))) {
        const documentLink = document.createElement('a');
        documentLink.className = 'news-document';
        documentLink.href = 'https://drive.google.com/file/d/' + encodeURIComponent(post.attachmentId) + '/view' +
          (post.attachmentResourceKey ? '?resourcekey=' + encodeURIComponent(post.attachmentResourceKey) : '');
        documentLink.target = '_blank';
        documentLink.rel = 'noopener noreferrer';
        documentLink.textContent = 'Consulter ou télécharger le document' + (post.attachmentName ? ' : ' + post.attachmentName : '');
        copy.append(documentLink);
      }
      card.append(copy);
      container.append(card);
    });
    if (container.children.length) {
      document.getElementById('actualites').hidden = false;
      document.getElementById('newsLink').hidden = false;
    }
  }).catch(error => {
    console.error('Chargement du contenu du site impossible :', error);
    const warning = document.getElementById('siteContentWarning');
    if (warning) warning.hidden = false;
  });
})();
