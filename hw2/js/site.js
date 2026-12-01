'use strict';

// Create text elements without interpreting data as HTML.
function element(tag, text) {
  const result = document.createElement(tag);
  if (text !== undefined) result.textContent = text;
  return result;
}

function link(text, address) {
  const result = element('a', text);
  result.href = address;
  return result;
}

function backToTop() {
  const paragraph = element('p');
  paragraph.append(link('К началу страницы', '#top'));
  return paragraph;
}

async function readData(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error('Не удалось загрузить файл');
  return response.json();
}

async function showEquipment() {
  const container = document.getElementById('catalog');
  if (!container) return;
  try {
    const items = await readData('data/equipment.json');
    container.replaceChildren();
    for (const item of items) {
      const block = element('article');
      block.append(
        element('h3', item.name),
        element('p', 'Категория: ' + item.category),
        element('p', item.description),
        element('p', item.detail)
      );
      container.append(block);
    }
  } catch (error) {
    container.textContent = 'Не удалось загрузить список. Обновите страницу и попробуйте ещё раз.';
  } finally {
    container.setAttribute('aria-busy', 'false');
  }
}

function personBlock(person) {
  const block = element('article');
  block.className = 'person';
  if (person.photo) {
    const photo = document.createElement('img');
    photo.src = person.photo;
    photo.alt = person.name;
    photo.width = 100;
    block.append(photo);
  }
  const text = element('div');
  text.append(element('h3', person.name), element('p', person.role));
  if (!person.photo) text.append(element('p', 'Фотография пока не добавлена.'));
  const email = element('p');
  if (person.email) email.append(link(person.email, 'mailto:' + person.email));
  else email.textContent = 'Электронная почта пока не добавлена.';
  text.append(email);
  if (person.url) {
    const source = element('p');
    source.append(link('Страница на сайте университета', person.url));
    text.append(source);
  }
  if (person.note) text.append(element('p', person.note));
  block.append(text);
  return block;
}

async function showAbout() {
  const container = document.getElementById('about-data');
  if (!container) return;
  try {
    const data = await readData('data/about.json');
    const student = element('section');
    student.id = 'student';
    student.append(element('h2', 'Раздел 1. Студент'), personBlock(data.student));
    const works = element('ul');
    for (const work of data.works) {
      const item = element('li');
      item.append(link(work.name, work.url));
      works.append(item);
    }
    student.append(works, backToTop());

    const program = element('section');
    program.id = 'program';
    program.append(
      element('h2', 'Раздел 2. Образовательная программа'),
      element('h3', data.program.name),
      element('p', data.program.university),
      element('p', data.program.description),
      link('Сайт образовательной программы', data.program.url),
      backToTop()
    );

    const people = element('section');
    people.id = 'people';
    people.append(element('h2', 'Раздел 3. Руководитель и менеджер'));
    for (const person of data.people) people.append(personBlock(person));
    people.append(
      element('p', 'Сведения проверены ' + data.checked + '. Источник: официальный сайт НИУ ВШЭ.'),
      backToTop()
    );
    container.replaceChildren(student, program, people);
  } catch (error) {
    container.textContent = 'Не удалось загрузить сведения. Обновите страницу и попробуйте ещё раз.';
  } finally {
    container.setAttribute('aria-busy', 'false');
  }
}

showEquipment();
showAbout();
