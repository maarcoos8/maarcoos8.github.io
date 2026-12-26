// La escena 3D pesa más que el resto de la web: se carga aparte, cuando el texto ya se ve.
const root = document.documentElement;
if (root.classList.contains('gl'))
  import('./scene')
    .then(({ start }) => start())
    .catch((error) => {
      console.error(error);
      root.classList.remove('gl'); // sin 3D, la página enseña las capturas normales
    });
