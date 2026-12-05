import axios from 'axios';
import type { ContainershipAttribute } from '../types/containerships';

interface AttributesResponse { data: ContainershipAttribute[] }

export async function containershipsGetAttributes(id: number, signal?: AbortSignal) {
  const response = await axios.get<AttributesResponse>(`/api/containerships/${id}/attributes`, { signal, timeout: 15000 });
  return response.data.data;
}
