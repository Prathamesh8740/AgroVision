const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function simulateRequest<T>(data: T, failRate = 0.1): Promise<T> {
  await wait(800);

  if (Math.random() < failRate) {
    throw new Error('Something went wrong. Please try again.');
  }

  return data;
}
