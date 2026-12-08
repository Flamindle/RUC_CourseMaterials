document.querySelectorAll<HTMLAnchorElement>('.card').forEach((card, i) => {
  card.style.setProperty('--delay', `${i * 90}ms`);
  card.animate([{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 500, delay: i * 90, fill: 'both'});
});
