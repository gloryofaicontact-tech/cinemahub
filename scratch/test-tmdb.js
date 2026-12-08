require('dotenv').config();
const { fetchPopularPaginatedAction } = require('../src/app/actions/tmdb');

async function test() {
  try {
    console.log('Testing fetchPopularPaginatedAction(1)...');
    const data = await fetchPopularPaginatedAction(1);
    console.log('Success! Results count:', data.movies.length);
  } catch (err) {
    console.error('Failed!', err.message);
  }
}

test();
