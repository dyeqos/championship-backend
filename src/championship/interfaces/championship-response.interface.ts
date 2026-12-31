import { ParameterResponse } from 'src/parameters/interfaces/parameter-response.interface';

export interface ChampionshipResponse {
  id: number;
  name: ParameterResponse;
  management: number;
  version: number;
  category: ParameterResponse;
  gender: number;
  state: number;
  dateInit: string | null;
  dateEnd: string | null;
  totalTeams: number;
  tags: string[];
  progress: number;
  minTeams: number;
  maxTeams: number | null;
  timezone: string;
}
