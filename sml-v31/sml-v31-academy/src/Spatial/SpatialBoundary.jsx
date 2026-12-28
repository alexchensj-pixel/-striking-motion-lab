import React from 'react';

// Si una parte de la página falla (el 3D, el mapa, un formulario), se ve su `fallback` y el resto sigue funcionando.
export default class SpatialBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error('SML spatial scene unavailable:', error); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
