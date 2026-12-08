import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from '../env'

export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false, // We can't use CDN for writing data
  token: process.env.SANITY_API_WRITE_TOKEN,
})
