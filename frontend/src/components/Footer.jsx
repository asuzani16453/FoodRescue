
function Footer() {
  return (
    <footer className="footer">
      <h3>FoodRescue</h3>
      <p>Less waste, more taste.</p>
      <p>Save food. Save money. Help the planet.</p>
      <small>
        &copy; {new Date().getFullYear()} FoodRescue
      </small>
    </footer>
  );
}

export default Footer;
