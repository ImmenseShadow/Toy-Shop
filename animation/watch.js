
  // Edit this list. One entry per news card on the main page.
  // Video paths are relative to this file (the animation folder).
  const news = {
    1: { title: 'News Title One',   tag: 'ALERT',  date: '19 Oct 2026', video: 'video1.mp4' },
    2: { title: 'News Title Two',   tag: 'INFO',   date: '20 Oct 2026', video: 'video2.mp4' },
    3: { title: 'News Title Three', tag: 'UPDATE', date: '21 Oct 2026', video: 'video3.mp4' },
    4: { title: 'News Title Four',  tag: 'ALERT',  date: '19 Oct 2026', video: 'video4.mp4' },
    5: { title: 'News Title Five',  tag: 'INFO',   date: '20 Oct 2026', video: 'video5.mp4' },
    6: { title: 'News Title Six',   tag: 'UPDATE', date: '21 Oct 2026', video: 'video6.mp4' },
    7: { title: 'News Title Seven', tag: 'UPDATE', date: '21 Oct 2026', video: 'video7.mp4' },
    8: { title: 'News Title Eight', tag: 'UPDATE', date: '21 Oct 2026', video: 'video8.mp4' }
  };

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const story = news[id] || news[1];

  document.title = story.title;
  document.getElementById('headline').textContent = story.title;
  document.getElementById('tag').textContent = story.tag;
  document.getElementById('date').textContent = story.date;
  document.getElementById('views').textContent = (1200 + Number(id || 1) * 317) + ' views';
  document.getElementById('summary').textContent =
    'A short summary of this update goes here, giving readers the key point in one or two lines.';

  document.getElementById('body').innerHTML =
    '<p>The full article text goes here. Explain what happened, who is involved and why it matters to readers.</p>' +
    '<p>Add more paragraphs for background, quotes and what happens next. You can replace this text for each story.</p>';

  // Video with a fallback if the file is missing
  const video = document.getElementById('main-video');
  const noVideo = document.getElementById('no-video');
  video.src = story.video;
  video.addEventListener('error', () => {
    video.style.display = 'none';
    noVideo.style.display = 'flex';
  });

  // Related news (every story except the current one)
  const related = document.getElementById('related');
  Object.keys(news).forEach(key => {
    if (key === String(id)) return;
    const item = news[key];
    const link = document.createElement('a');
    link.className = 'related-item';
    link.href = 'watch.html?id=' + key + '&title=' + encodeURIComponent(item.title);
    link.innerHTML =
      '<div class="thumb"></div>' +
      '<div><h4>' + item.title + '</h4><small>' + item.tag + ' / ' + item.date + '</small></div>';
    related.appendChild(link);
  });

  // Like and share
  document.getElementById('like-btn').addEventListener('click', e => {
    e.target.classList.toggle('on');
  });

  document.getElementById('share-btn').addEventListener('click', e => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      e.target.textContent = 'Link copied';
      setTimeout(() => (e.target.textContent = 'Share'), 1500);
    }).catch(() => {});
  });

  // Comments
  const commentInput = document.getElementById('comment-input');
  const commentList = document.getElementById('comment-list');

  function addComment() {
    const text = commentInput.value.trim();
    if (!text) return;
    const div = document.createElement('div');
    div.className = 'comment';
    div.innerHTML = '<div class="avatar"></div><div><strong>You</strong> <small>just now</small><br></div>';
    div.lastChild.appendChild(document.createTextNode(text));
    commentList.prepend(div);
    commentInput.value = '';
  }

  document.getElementById('comment-btn').addEventListener('click', addComment);
  commentInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') addComment();
  });