const dialog = document.querySelector('.gallery dialog')
for (const card of document.querySelectorAll('.cards button')) {
  card.addEventListener('click', () => {
    dialog.querySelector('img').src = card.querySelector('img').src
    dialog.querySelector('.label').textContent = card.querySelector('span').textContent
    dialog.querySelector('h3').textContent = card.querySelector('strong').textContent
    dialog.querySelector('p').textContent = card.querySelector('[hidden]').textContent
    dialog.showModal()
  })
}
dialog.querySelector('button').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close()
})
