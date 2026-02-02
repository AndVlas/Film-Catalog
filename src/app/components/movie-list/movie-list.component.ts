import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models/movie.interface';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-movie-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MovieCardComponent],
  templateUrl: './movie-list.component.html',
  styleUrl: './movie-list.component.scss'
})
export class MovieListComponent implements OnInit {
  private movieService = inject(MovieService);
  
  movies = signal<Movie[]>([]);
  filteredMovies = computed(() => {
    const searchTerm = this.searchTerm().toLowerCase().trim();
    if (!searchTerm) {
      return this.movies();
    }
    return this.movies().filter(movie => 
      movie.title.toLowerCase().includes(searchTerm)
    );
  });
  
  searchTerm = signal<string>('');
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadMovies();
  }

  loadMovies(): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    this.movieService.getMovies().subscribe({
      next: (movies) => {
        this.movies.set(movies);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.message || 'Не удалось загрузить фильмы');
        this.isLoading.set(false);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
  }
}
