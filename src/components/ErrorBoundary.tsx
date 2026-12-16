import React from 'react';
import {ErrorView} from './ErrorView';

type Props = {children: React.ReactNode};
type State = {error: Error | null};

export class ErrorBoundary extends React.Component<Props, State> {
  override state: State = {error: null};

  static getDerivedStateFromError(error: Error): State {
    return {error};
  }

  override componentDidCatch(error: Error): void {
    // Keep the log so native console / Flipper can pick it up.
    // eslint-disable-next-line no-console
    console.warn('ErrorBoundary caught:', error);
  }

  reset = () => this.setState({error: null});

  override render() {
    const {error} = this.state;
    if (!error) return this.props.children;
    return (
      <ErrorView
        title="Something went wrong"
        message={error.message || 'Unexpected error.'}
        onRetry={this.reset}
      />
    );
  }
}
