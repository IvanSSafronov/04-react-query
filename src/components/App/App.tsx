import toast, {Toaster} from "react-hot-toast";
import {useQuery} from "@tanstack/react-query";
import {useEffect, useState} from "react";

import type {Movie} from "../../types/movie.ts";
import SearchBar from "../SearchBar/SearchBar.tsx";
import {fetchMovies} from "../../services/movieService.ts";
import MovieGrid from "../MovieGrid/MovieGrid.tsx";
import MovieModal from "../MovieModal/MovieModal.tsx";
import Loader from "../Loader/Loader.tsx";
import ErrorMessage from "../ErrorMessage/ErrorMessage.tsx";

import css from "./App.module.css"
import ReactPaginateModule from "react-paginate";
import type { ReactPaginateProps } from "react-paginate";
import type { ComponentType } from "react";

type ModuleWithDefault<T> = { default: T };

const ReactPaginate = (
    ReactPaginateModule as unknown as ModuleWithDefault<ComponentType<ReactPaginateProps>>
).default;


export default function App() {
const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [page, setPage] = useState<number>(1);
    const [query, setQuery] = useState<string>("");

    const {data, isError, isLoading, isFetching, isSuccess} =
        useQuery({
            queryKey: ["movies", query, page],
            queryFn: () => fetchMovies(query, page),
            enabled: query !== "",
            placeholderData: (previousData) => previousData,
        });

    const totalPages = data?.total_pages ?? 0;
    const movies = data?.results ?? [];

    const handlePageClick = ({selected}: { selected: number }) => {
        setPage(selected + 1);
    }
const handleSearch = (newQuery: string) => {
        setQuery(newQuery);
        setPage(1);
    }

    useEffect(() => {
        if (isSuccess && movies.length === 0) {
            toast.error("No movies found for your request");
            return;
        }
    }, [isSuccess, movies.length]);

    const openModal = (movie: Movie): void => {
        setSelectedMovie(movie);
    }

    const closeModal = () => {
        setSelectedMovie(null);
    }
return (
        <>
            <div className={css.app}>
                <SearchBar onSubmit={handleSearch}/>
                <Toaster position="top-center"/>

                {isLoading && <Loader/>}
                {isError && <ErrorMessage/>}
{totalPages > 1 &&
                    <ReactPaginate
       breakLabel="..."
                     pageCount={totalPages}
                        pageRangeDisplayed={5}
                        marginPagesDisplayed={1}
                        onPageChange={handlePageClick}
                        forcePage={page - 1}
                        containerClassName={css.pagination}
                        activeClassName={css.active}
                        previousLabel="←"
                        nextLabel="→"
                    />}

{isFetching && !isLoading && (
                    <p className={css.fetching}>Fetching...</p>)}

                {isSuccess && movies.length > 0 && (<MovieGrid movies={movies} onSelect={openModal}/>)}

                {selectedMovie && (<MovieModal movie={selectedMovie} onClose={closeModal}/>)}
            </div>
        </>
    );
}