
// ToDoの追加・完了・削除・カテゴリー分類
// 進行率の計算と背景の浮上演出
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const categoryInput = document.getElementById('todo-category');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');
const clock = document.getElementById('current-time');

// カテゴリー一覧
const categories = [
  '学習',
  '部活',
  '遊び',
  '旅行',
  'その他'
];

// ToDoを読み込む
let todos = loadTodos();

// 進行率表示を作る
createProgressArea();

// 最初の画面を表示
render();

// 現在時刻を表示する
function updateClock() {
  const now = new Date();

  clock.textContent = now.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

// 最初に時刻を表示し、1秒ごとに更新する
updateClock();
setInterval(updateClock, 1000);

// 進行率を表示する場所を作る
function createProgressArea() {
  const heading = document.querySelector('.section-heading');

  const container = document.createElement('div');
  container.className = 'progress-container';

  const info = document.createElement('div');
  info.className = 'progress-info';

  const label = document.createElement('span');
  label.textContent = '予定の進行率';

  const percentageText = document.createElement('span');
  percentageText.id = 'progress-percentage';
  percentageText.textContent = '0%';

  info.append(label, percentageText);

  const bar = document.createElement('div');
  bar.className = 'progress-bar';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', '予定の進行率');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', '0');

  const fill = document.createElement('div');
  fill.className = 'progress-fill';
  fill.id = 'progress-fill';

  bar.append(fill);
  container.append(info, bar);

  // 一覧の見出しのすぐ下に追加
  heading.insertAdjacentElement('afterend', container);
}

// ToDoを追加する
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  const category = categoryInput.value;

  todos.push({
    id: crypto.randomUUID(),
    text: text,
    category: categories.includes(category)
      ? category
      : 'その他',
    completed: false
  });

  input.value = '';

  saveAndRender();

  input.focus();
});

// 保存されたToDoを読み込む
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    // 以前のToDoにもカテゴリーを設定する
    return stored.map(todo => ({
      ...todo,
      category: categories.includes(todo.category)
        ? todo.category
        : 'その他',
      completed: Boolean(todo.completed)
    }));

  } catch {
    return [];
  }
}

// ToDoを保存して画面を更新する
function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}

// 進行率を計算して表示する
function updateProgress() {
  const total = todos.length;

  const completed = todos.filter(
    todo => todo.completed
  ).length;

  // ToDoがない場合は0%
  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  // 進行率の数字を更新
  document.getElementById(
    'progress-percentage'
  ).textContent = `${percentage}%`;

  // バーの長さを更新
  const fill = document.getElementById('progress-fill');
  fill.style.width = `${percentage}%`;

  // アクセシビリティ用の数値も更新
  const bar = fill.parentElement;
  bar.setAttribute('aria-valuenow', percentage);

  // 背景を浮上させる
  document.documentElement.style.setProperty(
    '--rise-progress',
    `${percentage}%`
  );
}

// ToDo一覧を表示する
function render() {
  list.replaceChildren();

  // カテゴリーごとにまとめて表示する
  for (const category of categories) {

    const categoryTodos = todos.filter(todo => {
      const todoCategory = categories.includes(todo.category)
        ? todo.category
        : 'その他';

      return todoCategory === category;
    });

    for (const todo of categoryTodos) {
      const item = document.createElement('li');

      item.className =
        'todo-item' + (todo.completed ? ' completed' : '');

      // 完了チェックボックス
      const check = document.createElement('input');

      check.type = 'checkbox';
      check.checked = Boolean(todo.completed);

      check.setAttribute(
        'aria-label',
        todo.text + 'を完了にする'
      );

      check.addEventListener('change', () => {
        todo.completed = check.checked;
        saveAndRender();
      });

      // カテゴリー表示
      const categoryLabel = document.createElement('span');

      categoryLabel.className = 'todo-category';
      categoryLabel.textContent = categories.includes(todo.category)
        ? todo.category
        : 'その他';

      // ToDoの内容
      const text = document.createElement('span');

      text.className = 'todo-text';
      text.textContent = todo.text;

      // 削除ボタン
      const deleteButton = document.createElement('button');

      deleteButton.type = 'button';
      deleteButton.className = 'delete-button';
      deleteButton.textContent = '削除';

      deleteButton.setAttribute(
        'aria-label',
        todo.text + 'を削除'
      );

      deleteButton.addEventListener('click', () => {
        todos = todos.filter(
          item => item.id !== todo.id
        );

        saveAndRender();
      });

      item.append(
        check,
        categoryLabel,
        text,
        deleteButton
      );

      list.append(item);
    }
  }

  // ToDoがない場合のメッセージ
  emptyMessage.hidden = todos.length > 0;

  // 進行率と背景を更新
  updateProgress();
}
