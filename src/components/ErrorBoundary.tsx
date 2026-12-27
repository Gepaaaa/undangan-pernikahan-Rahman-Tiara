import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FBF9F5] px-6 text-center text-[#1C1917]">
          <p className="font-sans text-xs tracking-[0.18em] text-[#967B4E]">
            Undangan Rahman &amp; Tiara
          </p>
          <h1 className="mt-3 font-serif text-3xl">
            Terjadi kendala saat memuat halaman
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#5C554C]">
            Silakan muat ulang halaman ini untuk kembali melihat undangan pernikahan.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 bg-[#254032] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#1B2F25] cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
