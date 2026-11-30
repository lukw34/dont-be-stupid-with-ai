import { createLimiter } from './rate.limit';

const limit = createLimiter(2);

(async () => {
  console.log('Start');
  const fetchUser = async (id: number): Promise<{ id: number; name: string }> =>
    new Promise((resolve) => {
      console.log(id);
      setTimeout(
        () => {
          console.log(`${id} - done`);
          resolve({ id, name: `User ${id}` });
        },
        Math.floor(Math.random() * 2000) + 500,
      );
    });

  try {
    const results = await Promise.allSettled([
      limit(() => fetchUser(1)),
      limit(() => fetchUser(2)),
      limit(() => fetchUser(3)),
      limit(() => 42),
      limit(() => Promise.reject('zdupcylo ise')),
      limit(() => fetchUser(4)),
    ]);
    results.forEach((results) => console.log(results));
  } catch (e) {
    console.log('ERRROR');
    console.log(e);
  }
})();
