import { useEffect, useState } from 'react';

export type ApiListState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; items: T[] };

export function useApiList<T>(load: () => Promise<T[]>): ApiListState<T> {
  const [state, setState] = useState<ApiListState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    void load()
      .then((items) => {
        if (active) setState({ status: 'success', items });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [load]);

  return state;
}
