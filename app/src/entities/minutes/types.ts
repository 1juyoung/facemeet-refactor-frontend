export interface MeetingMinutes {
  id: string;
  meeting_id: string;
  date: string;
  content: string;
}

export interface CreateMinutesRequest {
  content: string;
}

export interface UpdateMinutesRequest {
  content?: string;
}
