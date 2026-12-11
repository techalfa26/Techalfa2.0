import { Link } from 'react-router-dom'

export default function NotFound() {
  return <section className="utility-page not-found-page">
    <span className="eyebrow-cosmic">SIGNAL LOST</span>
    <h1>404 <em>NOT FOUND</em></h1>
    <p>This route is outside the TechAlfa 2.0 map.</p>
    <Link className="gold-button" to="/">RETURN HOME</Link>
  </section>
}
