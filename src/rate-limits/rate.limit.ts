type PromiseResolve<T> = (value: T) => void;
type PromoiseReject<E> = (reason?: E) => void;

export const createLimiter = (maxConcurrent: number) => {
  const queue: (() => Promise<unknown>)[] = [];
  let activeCount = 0;

  const run = <T, E = Error>(
    fn: () => T | Promise<T>,
    resolve: PromiseResolve<T>,
    reject: PromoiseReject<E>,
  ) => {
    activeCount++;
    return Promise.resolve()
      .then(fn)
      .then(resolve)
      .catch(reject)
      .finally(() => {
        activeCount--;
        runNext();
      });
  };
  const runNext = () => {
    if (queue.length > 0 && activeCount < maxConcurrent) {
      const nextFn = queue.shift();
      if (nextFn) {
        nextFn();
      }
    }
  };
  return <T>(fn: () => T | Promise<T>) => {
    return new Promise<T>((resolve, reject) => {
      queue.push(() => run(fn, resolve, reject));
      runNext();
    });
  };
};
