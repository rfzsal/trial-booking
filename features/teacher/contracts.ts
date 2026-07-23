export type TeacherClassSummary = {
  id: string;
  title: string;
  capacity: number;
  confirmedCount: number;
};

export type TeacherRoster = {
  id: string;
  title: string;
  capacity: number;
  students: Array<{
    bookingId: string;
    name: string;
  }>;
};
