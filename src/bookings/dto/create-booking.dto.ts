import { IsEmail, IsInt, IsString, Length, Max, Min } from 'class-validator';

// Validation rules match validateBooking() in the Vue app; the server checks
// them again because anyone can send requests directly without the UI form.
export class CreateBookingDto {
  @IsString()
  @Length(2, 100)
  name: string;

  @IsEmail()
  email: string;

  @IsInt()
  @Min(1)
  @Max(4)
  seats: number;
}
