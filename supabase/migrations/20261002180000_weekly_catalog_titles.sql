-- Rewatch only: ohgudqjjbloagcztxviz.
-- TMDB snapshot 2026-10-02: Indian/US films with IN/US theatrical or digital
-- release events 2026-09-28 through 2026-10-04, plus four explicitly requested titles.
-- Excludes shorts with known runtime <40m, sports events and pre-2000 titles.
-- Original release dates stay distinct from regional/streaming release dates.
-- Preserve curated metadata, artwork, visibility and deleted state on conflicts.
begin;
insert into public.titles ("id","tmdb_id","kind","title","release_date","year","language","original_language","edition_type","audio_languages","spoken_languages","runtime","genres","moods","director","cast","poster","backdrop","overview","source_url","providers","videos","imported_at")
select "id","tmdb_id","kind","title","release_date","year","language","original_language","edition_type","audio_languages","spoken_languages","runtime","genres","moods","director","cast","poster","backdrop","overview","source_url","providers","videos","imported_at" from jsonb_populate_recordset(null::public.titles,'[
  {
    "id": "movie-141",
    "tmdb_id": 141,
    "kind": "movie",
    "title": "Donnie Darko",
    "release_date": "2001-01-19",
    "year": 2001,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 114,
    "genres": [
      "Fantasy",
      "Drama",
      "Mystery"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Richard Kelly",
    "cast": [
      "Jake Gyllenhaal",
      "Jena Malone",
      "James Duval",
      "Drew Barrymore",
      "Beth Grant",
      "Maggie Gyllenhaal",
      "Mary McDonnell",
      "Holmes Osborne",
      "Noah Wyle",
      "Katharine Ross",
      "Patrick Swayze",
      "Daveigh Chase"
    ],
    "poster": "/j2AtZFsflxiluaNtajMTI0Avm8C.jpg",
    "backdrop": "/msCHK5Kh1YbdZ0zPJ2nzPUhhSN9.jpg",
    "overview": "After narrowly escaping a bizarre accident, a troubled teenager is plagued by visions of a large bunny rabbit that manipulates him to commit a series of crimes.",
    "source_url": "https://www.themoviedb.org/movie/141",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/141-donnie-darko/watch?locale=IN",
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          }
        ],
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 119,
            "provider_name": "Amazon Prime Video",
            "display_priority": 1
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 70
          }
        ],
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/141-donnie-darko/watch?locale=US",
        "ads": [
          {
            "logo_path": "/b7uhrYJtAe7b1ieJGg705vTbwrX.png",
            "provider_id": 207,
            "provider_name": "The Roku Channel",
            "display_priority": 29
          },
          {
            "logo_path": "/fN4czqaMQNLeF6sSSIjGbAWzvwK.png",
            "provider_id": 300,
            "provider_name": "Pluto TV",
            "display_priority": 72
          },
          {
            "logo_path": "/ezTLm8lPMse9QRKTYInPOBD2jUM.png",
            "provider_id": 439,
            "provider_name": "Shout! Factory TV",
            "display_priority": 79
          },
          {
            "logo_path": "/gqaJWT5oFiJyVDojVLYRSFPbhQ1.png",
            "provider_id": 235,
            "provider_name": "YouTube Free",
            "display_priority": 95
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          },
          {
            "logo_path": "/1gC0K43JMyMtVpqczxvwBp0pkxn.png",
            "provider_id": 2077,
            "provider_name": "Plex Channel",
            "display_priority": 127
          },
          {
            "logo_path": "/fuVBtr57kxnYzOILZ38xqSmBeyR.png",
            "provider_id": 613,
            "provider_name": "Amazon Prime Video Free with Ads",
            "display_priority": 140
          },
          {
            "logo_path": "/9dEuvA8wg5TSeFBZlPxSVxFdimJ.png",
            "provider_id": 73,
            "provider_name": "Tubi TV",
            "display_priority": 346
          },
          {
            "logo_path": "/46U3TOB3PhVDjA7qaFOuYSaGMiq.png",
            "provider_id": 1898,
            "provider_name": "Amazon MX Player",
            "display_priority": 381
          }
        ],
        "free": [
          {
            "logo_path": "/cltb8XKan9ierp23ItPmCOcVLRa.png",
            "provider_id": 191,
            "provider_name": "Kanopy",
            "display_priority": 35
          },
          {
            "logo_path": "/dNF4vWhF3TduWvOyfVxEyTqSNRl.png",
            "provider_id": 2409,
            "provider_name": "Fawesome",
            "display_priority": 143
          }
        ],
        "flatrate": [
          {
            "logo_path": "/44uAnmSqvA4yBOdbPWN8YgQHjWm.png",
            "provider_id": 15,
            "provider_name": "Hulu",
            "display_priority": 2
          },
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 9,
            "provider_name": "Amazon Prime Video",
            "display_priority": 4
          },
          {
            "logo_path": "/3wF8xISfVlcrc8X3jaa3uMUFGAr.png",
            "provider_id": 257,
            "provider_name": "fuboTV",
            "display_priority": 10
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 201
          },
          {
            "logo_path": "/ydhPmamP2uIMipgq8qIEfmcw2hT.png",
            "provider_id": 600,
            "provider_name": "Shout! Factory Amazon Channel",
            "display_priority": 317
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          }
        ]
      }
    },
    "videos": [
      {
        "title": "25th Anniversary Trailer",
        "key": "iVdehGAy4zA",
        "type": "Trailer"
      },
      {
        "title": "25th Anniversary",
        "key": "0Cr6f4Mpg5Y",
        "type": "Teaser"
      },
      {
        "title": "Official Clip - Prof. Kenneth Monnitoff",
        "key": "yauNBMIGKFs",
        "type": "Clip"
      },
      {
        "title": "Official 4K Trailer",
        "key": "71RaE7JYTUU",
        "type": "Trailer"
      },
      {
        "title": "Arrow Video Selects - Donnie Darko by Mike Hewitt",
        "key": "ygIChB1k7AE",
        "type": "Featurette"
      },
      {
        "title": "Mark Kermode reviews Donnie Darko",
        "key": "AW_0GyJgN8c",
        "type": "Featurette"
      },
      {
        "title": "Head Over Heels",
        "key": "GMRi5dYgltc",
        "type": "Clip"
      },
      {
        "title": "iTunes Trailer",
        "key": "pHCWNKBCUqU",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:39.846539+00:00"
  },
  {
    "id": "movie-1690",
    "tmdb_id": 1690,
    "kind": "movie",
    "title": "Hostel",
    "release_date": "2006-01-06",
    "year": 2006,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Icelandic",
      "Japanese",
      "German",
      "Russian",
      "Slovak",
      "Dutch",
      "Czech",
      "Spanish"
    ],
    "runtime": 94,
    "genres": [
      "Horror"
    ],
    "moods": [],
    "director": "Eli Roth",
    "cast": [
      "Jay Hernandez",
      "Derek Richardson",
      "Eythor Gudjonsson",
      "Barbara Nedeljakova",
      "Jana Kaderabkova",
      "Jennifer Lim",
      "Jan Vlasák",
      "Jana Havlickova",
      "Keiko Seiko",
      "Paula Wild",
      "Rick Hoffman",
      "Ľubomír Bukový"
    ],
    "poster": "/dDrtuWUKhgUGp12kgUWuP0NpTdF.jpg",
    "backdrop": "/dF6GNQ0TnZkr1t4wBt36Xc0Pccd.jpg",
    "overview": "Three backpackers head to a Slovakian city that promises to meet their hedonistic expectations, with no idea of the hell that awaits them.",
    "source_url": "https://www.themoviedb.org/movie/1690",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1690-hostel/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "flatrate": [
          {
            "logo_path": "/eBWPJM5uHLjiuYmPQKz8LPLza7o.png",
            "provider_id": 2180,
            "provider_name": "Sony Pictures Amazon Channel",
            "display_priority": 54
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1690-hostel/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "ads": [
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          },
          {
            "logo_path": "/1gC0K43JMyMtVpqczxvwBp0pkxn.png",
            "provider_id": 2077,
            "provider_name": "Plex Channel",
            "display_priority": 127
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "flatrate": [
          {
            "logo_path": "/xMyod7PSWlER7Q8FLDqVckKeyyB.png",
            "provider_id": 635,
            "provider_name": "AMC+ Roku Premium Channel",
            "display_priority": 30
          },
          {
            "logo_path": "/9GQLqBo5obK0r3nhZl24BadRKPq.png",
            "provider_id": 2445,
            "provider_name": "MovieSphere+ Amazon Channel",
            "display_priority": 290
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Hostel (2005) ORIGINAL TRAILER [HD 1080p]",
        "key": "R0ShE0EbcCA",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:39.852746+00:00"
  },
  {
    "id": "movie-376867",
    "tmdb_id": 376867,
    "kind": "movie",
    "title": "Moonlight",
    "release_date": "2016-10-21",
    "year": 2016,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 112,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Barry Jenkins",
    "cast": [
      "Trevante Rhodes",
      "André Holland",
      "Janelle Monáe",
      "Ashton Sanders",
      "Jharrel Jerome",
      "Alex R. Hibbert",
      "Jaden Piner",
      "Naomie Harris",
      "Mahershala Ali",
      "Shariff Earp",
      "Duan Sanderson",
      "Herman ''Caheei McGloun"
    ],
    "poster": "/qLnfEmPrDjJfPyyddLJPkXmshkp.jpg",
    "backdrop": "/jm1oD3eB08LImSwL1LrzF9AJQ5b.jpg",
    "overview": "The tender, heartbreaking story of a young man’s struggle to find himself, told across three defining chapters in his life as he experiences the ecstasy, pain, and beauty of falling in love, while grappling with his own sexuality.",
    "source_url": "https://www.themoviedb.org/movie/376867",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/376867-moonlight/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/6qPtM96UZkt3Bu4ZFPsDeHFWUZ2.png",
            "provider_id": 486,
            "provider_name": "Spectrum On Demand",
            "display_priority": 119
          }
        ],
        "flatrate": [
          {
            "logo_path": "/44uAnmSqvA4yBOdbPWN8YgQHjWm.png",
            "provider_id": 15,
            "provider_name": "Hulu",
            "display_priority": 2
          }
        ],
        "ads": [
          {
            "logo_path": "/b7uhrYJtAe7b1ieJGg705vTbwrX.png",
            "provider_id": 207,
            "provider_name": "The Roku Channel",
            "display_priority": 29
          },
          {
            "logo_path": "/gqaJWT5oFiJyVDojVLYRSFPbhQ1.png",
            "provider_id": 235,
            "provider_name": "YouTube Free",
            "display_priority": 95
          }
        ]
      }
    },
    "videos": [
      {
        "title": "How Black Cinema Shaped Barry Jenkins'' MOONLIGHT",
        "key": "X-hOpaa2wjo",
        "type": "Featurette"
      },
      {
        "title": "Most Intimate Moments | Moonlight | Prime Video",
        "key": "1bMDm-HCDCI",
        "type": "Featurette"
      },
      {
        "title": "Chiron''s eerste gay kus | Moonlight | Amazon Prime Video NL",
        "key": "I8ft58-gFFw",
        "type": "Clip"
      },
      {
        "title": "Moonlight | Swimming Clip | Netflix",
        "key": "mfKvIXAi7MM",
        "type": "Clip"
      },
      {
        "title": "Barry Jenkins the swimming scene in MOONLIGHT",
        "key": "79-vrgOLpWE",
        "type": "Featurette"
      },
      {
        "title": "\"Moonlight\" wins Best Picture | 89th Oscars (2017)",
        "key": "GCQn_FkFElI",
        "type": "Featurette"
      },
      {
        "title": "\"Moonlight\" wins Best Adapted Screenplay | 89th Oscars (2017)",
        "key": "kTEi8Cf04FY",
        "type": "Featurette"
      },
      {
        "title": "Mahershala Ali wins Best Supporting Actor | 89th Oscars (2017)",
        "key": "TPLZdBNYaYg",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.173266+00:00"
  },
  {
    "id": "movie-425274",
    "tmdb_id": 425274,
    "kind": "movie",
    "title": "Now You See Me: Now You Don''t",
    "release_date": "2025-11-12",
    "year": 2025,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 112,
    "genres": [
      "Crime",
      "Thriller"
    ],
    "moods": [],
    "director": "Ruben Fleischer",
    "cast": [
      "Jesse Eisenberg",
      "Dominic Sessa",
      "Ariana Greenblatt",
      "Justice Smith",
      "Rosamund Pike",
      "Woody Harrelson",
      "Dave Franco",
      "Isla Fisher",
      "Lizzy Caplan",
      "Morgan Freeman",
      "Andrew Santino",
      "Henry Fisher"
    ],
    "poster": "/oD3Eey4e4Z259XLm3eD3WGcoJAh.jpg",
    "backdrop": "/ufqytAlziHq5pljKByGJ8IKhtEZ.jpg",
    "overview": "The original Four Horsemen reunite with a new generation of illusionists to take on powerful diamond heiress Veronika Vanderberg, who leads a criminal empire built on money laundering and trafficking. The new and old magicians must overcome their differences to work together on their most ambitious heist yet.",
    "source_url": "https://www.themoviedb.org/movie/425274",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/425274-now-you-see-me-now-you-don-t/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 119,
            "provider_name": "Amazon Prime Video",
            "display_priority": 1
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 70
          }
        ],
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          }
        ],
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/425274-now-you-see-me-now-you-don-t/watch?locale=US",
        "flatrate": [
          {
            "logo_path": "/lgxDo2a3iGr617vm1rf0k5Hc8jz.png",
            "provider_id": 1855,
            "provider_name": "Starz Apple TV channel",
            "display_priority": 202
          }
        ],
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/hkw2s2Su8EyifB9EbbQP64Fj1xA.png",
            "provider_id": 331,
            "provider_name": "FlixFling",
            "display_priority": 94
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Isla, Rosamund and Ariana answering the BIG questions (new or OG Horsemen ofc)",
        "key": "LWuZc-oaeYo",
        "type": "Featurette"
      },
      {
        "title": "Official Clip ''We Made The Fifth Horseman Reappear''",
        "key": "ulrI4mQQH8w",
        "type": "Clip"
      },
      {
        "title": "don''t miss the #1 film in the WORLD.",
        "key": "KEnmKJK386c",
        "type": "Teaser"
      },
      {
        "title": "pov: you''ve only got a 1 min to chat with Ariana Greenblatt",
        "key": "GW5tPR4wi2s",
        "type": "Featurette"
      },
      {
        "title": "Critics agree - Now You See Me: Now You Don’t delivers the fun.",
        "key": "68TG5EycuAQ",
        "type": "Teaser"
      },
      {
        "title": "There’s still a few more tricks up our sleeves.",
        "key": "tPBDA8H90J4",
        "type": "Teaser"
      },
      {
        "title": "It’s good to be back.",
        "key": "_aafiClfl1s",
        "type": "Teaser"
      },
      {
        "title": "okay, but why hasn''t this magic trick happened yet???",
        "key": "cSuyrDR1dXk",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.204531+00:00"
  },
  {
    "id": "movie-581726",
    "tmdb_id": 581726,
    "kind": "movie",
    "title": "Infinite",
    "release_date": "2021-09-09",
    "year": 2021,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "Arabic",
      "English",
      "Indonesian",
      "Italian",
      "Japanese",
      "Russian",
      "Spanish",
      "Tibetan"
    ],
    "runtime": 106,
    "genres": [
      "Science Fiction",
      "Action",
      "Adventure"
    ],
    "moods": [
      "High energy"
    ],
    "director": "Antoine Fuqua",
    "cast": [
      "Mark Wahlberg",
      "Chiwetel Ejiofor",
      "Sophie Cookson",
      "Jason Mantzoukas",
      "Rupert Friend",
      "Toby Jones",
      "Dylan O''Brien",
      "Jóhannes Haukur Jóhannesson",
      "Liz Carr",
      "Kae Alexander",
      "Tom Hughes",
      "Joana Ribeiro"
    ],
    "poster": "/niw2AKHz6XmwiRMLWaoyAOAti0G.jpg",
    "backdrop": "/wjQXZTlFM3PVEUmKf1sUajjygqT.jpg",
    "overview": "Evan McCauley has skills he never learned and memories of places he has never visited. Self-medicated and on the brink of a mental breakdown, a secret group that call themselves “Infinites” come to his rescue, revealing that his memories are real.",
    "source_url": "https://www.themoviedb.org/movie/581726",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/581726-infinite/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          }
        ],
        "flatrate": [
          {
            "logo_path": "/ledoS6EgdjTNq8F1e6wubUQer18.png",
            "provider_id": 2336,
            "provider_name": "JioHotstar",
            "display_priority": 3
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/581726-infinite/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "free": [
          {
            "logo_path": "/gtjNBzAoGgUtYzt0UKXmwG34WWL.png",
            "provider_id": 212,
            "provider_name": "Hoopla",
            "display_priority": 36
          }
        ],
        "ads": [
          {
            "logo_path": "/gqaJWT5oFiJyVDojVLYRSFPbhQ1.png",
            "provider_id": 235,
            "provider_name": "YouTube Free",
            "display_priority": 95
          },
          {
            "logo_path": "/9dEuvA8wg5TSeFBZlPxSVxFdimJ.png",
            "provider_id": 73,
            "provider_name": "Tubi TV",
            "display_priority": 346
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Mark Wahlberg Loses It - ‘Could I Have My Pills, Please?’",
        "key": "m-v2Y-7bW4A",
        "type": "Clip"
      },
      {
        "title": "Official UK Trailer",
        "key": "a3RDnD9YVxA",
        "type": "Trailer"
      },
      {
        "title": "Clip - Buckle Up For High-Octane Sci-Fi Action",
        "key": "19YBZR8KaSI",
        "type": "Clip"
      },
      {
        "title": "Featurette",
        "key": "ZAJK7GWNt34",
        "type": "Featurette"
      },
      {
        "title": "Clip - Jolted Awake From A Mysterious Past",
        "key": "SbSPPuUZ8c4",
        "type": "Clip"
      },
      {
        "title": "Clip - Welcome To The Thrill Of Several Lifetimes",
        "key": "SYEBgUxFPwY",
        "type": "Clip"
      },
      {
        "title": "Clip - Forging A New Kind Of Hero",
        "key": "41yajHXfG0A",
        "type": "Clip"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.214753+00:00"
  },
  {
    "id": "movie-603692",
    "tmdb_id": 603692,
    "kind": "movie",
    "title": "John Wick: Chapter 4",
    "release_date": "2023-03-21",
    "year": 2023,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "Arabic",
      "Cantonese",
      "English",
      "French",
      "German",
      "Japanese",
      "Latin",
      "Russian",
      "Spanish"
    ],
    "runtime": 170,
    "genres": [
      "Action",
      "Thriller",
      "Crime"
    ],
    "moods": [
      "High energy"
    ],
    "director": "Chad Stahelski",
    "cast": [
      "Keanu Reeves",
      "Donnie Yen",
      "Bill Skarsgård",
      "Ian McShane",
      "Laurence Fishburne",
      "Lance Reddick",
      "Clancy Brown",
      "Hiroyuki Sanada",
      "Rina Sawayama",
      "Scott Adkins",
      "Aimée Kwan",
      "Marko Zaror"
    ],
    "poster": "/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg",
    "backdrop": "/7I6VUdPj6tQECNHdviJkUHD2u89.jpg",
    "overview": "With the price on his head ever increasing, John Wick uncovers a path to defeating The High Table. But before he can earn his freedom, Wick must face off against a new enemy with powerful alliances across the globe and forces that turn old friends into foes.",
    "source_url": "https://www.themoviedb.org/movie/603692",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/603692-john-wick-chapter-4/watch?locale=IN",
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          }
        ],
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/603692-john-wick-chapter-4/watch?locale=US",
        "flatrate": [
          {
            "logo_path": "/48bVXEIyCLSL9pZUQ7gB9ToyWto.png",
            "provider_id": 2528,
            "provider_name": "YouTube TV",
            "display_priority": 38
          },
          {
            "logo_path": "/1356slxu4QrHOMrEVDKHJXRo5sW.png",
            "provider_id": 2358,
            "provider_name": "Lionsgate+ Amazon Channel",
            "display_priority": 162
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/hkw2s2Su8EyifB9EbbQP64Fj1xA.png",
            "provider_id": 331,
            "provider_name": "FlixFling",
            "display_priority": 94
          },
          {
            "logo_path": "/6qPtM96UZkt3Bu4ZFPsDeHFWUZ2.png",
            "provider_id": 486,
            "provider_name": "Spectrum On Demand",
            "display_priority": 119
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "John Wick 4 - The Apartment Massacre - VFX Breakdown by Rodeo FX",
        "key": "eKl7NyhV6VA",
        "type": "Featurette"
      },
      {
        "title": "John Wick 4 - Arc - VFX Breakdown by Rodeo FX",
        "key": "mh5wzjQqBKo",
        "type": "Featurette"
      },
      {
        "title": "Special Feature - Caine",
        "key": "IlCkenKIe1U",
        "type": "Behind the Scenes"
      },
      {
        "title": "Special Feature - Chad & Keanu",
        "key": "jjqEWMgY9BQ",
        "type": "Behind the Scenes"
      },
      {
        "title": "Special Feature - Keanu’s Nunchucks",
        "key": "UYw0X2cOCV8",
        "type": "Behind the Scenes"
      },
      {
        "title": "Special Feature - Osaka Continental",
        "key": "ohieMx5bSM8",
        "type": "Behind the Scenes"
      },
      {
        "title": "Special Feature - John Wick the Western",
        "key": "mrv3XEg7IPg",
        "type": "Behind the Scenes"
      },
      {
        "title": "JOHN WICK: CHAPTER 4 Featurette - \"Lots Of Planning\" (2023) Action",
        "key": "QUvuxQYibK4",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.223268+00:00"
  },
  {
    "id": "movie-758323",
    "tmdb_id": 758323,
    "kind": "movie",
    "title": "The Pope''s Exorcist",
    "release_date": "2023-04-05",
    "year": 2023,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "Fulah",
      "German",
      "Italian",
      "Latin",
      "English",
      "Portuguese",
      "Spanish"
    ],
    "runtime": 103,
    "genres": [
      "Horror",
      "Thriller"
    ],
    "moods": [],
    "director": "Julius Avery",
    "cast": [
      "Russell Crowe",
      "Daniel Zovatto",
      "Alex Essoe",
      "Peter DeSouza-Feighoney",
      "Ralph Ineson",
      "Laurel Marsden",
      "Franco Nero",
      "Ryan O''Grady",
      "Bianca Bardoe",
      "Carrie Munro",
      "Cornell John",
      "Santi Bayón"
    ],
    "poster": "/jFC4LS5qTAT3PinzdEzINfu1CV9.jpg",
    "backdrop": "/3oqmk6mNWPatBKcjOOJLp5WW9zN.jpg",
    "overview": "Father Gabriele Amorth, Chief Exorcist of the Vatican, investigates a young boy''s terrifying possession and ends up uncovering a centuries-old conspiracy the Vatican has desperately tried to keep hidden.",
    "source_url": "https://www.themoviedb.org/movie/758323",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/758323-the-pope-s-exorcist/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/ledoS6EgdjTNq8F1e6wubUQer18.png",
            "provider_id": 2336,
            "provider_name": "JioHotstar",
            "display_priority": 3
          }
        ],
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/uQvhdtB8skccsGHmvKi3y5bqBsX.png",
            "provider_id": 232,
            "provider_name": "Zee5",
            "display_priority": 7
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/758323-the-pope-s-exorcist/watch?locale=US",
        "flatrate": [
          {
            "logo_path": "/44uAnmSqvA4yBOdbPWN8YgQHjWm.png",
            "provider_id": 15,
            "provider_name": "Hulu",
            "display_priority": 2
          },
          {
            "logo_path": "/3wF8xISfVlcrc8X3jaa3uMUFGAr.png",
            "provider_id": 257,
            "provider_name": "fuboTV",
            "display_priority": 10
          },
          {
            "logo_path": "/48bVXEIyCLSL9pZUQ7gB9ToyWto.png",
            "provider_id": 2528,
            "provider_name": "YouTube TV",
            "display_priority": 38
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/6qPtM96UZkt3Bu4ZFPsDeHFWUZ2.png",
            "provider_id": 486,
            "provider_name": "Spectrum On Demand",
            "display_priority": 119
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Demons Of The Spanish Inquisition",
        "key": "OoOQIjzFDwg",
        "type": "Clip"
      },
      {
        "title": "The Seal Of The Vatican",
        "key": "e5_c2YyBp3U",
        "type": "Clip"
      },
      {
        "title": "\"I Am Your Demise\"",
        "key": "XqZt_fzbJUA",
        "type": "Clip"
      },
      {
        "title": "Evil is real.",
        "key": "TEF-y4cmSBo",
        "type": "Teaser"
      },
      {
        "title": "An Assignment From The Pope",
        "key": "vY_Sb3QQWrQ",
        "type": "Clip"
      },
      {
        "title": "Introducing Father Amorth",
        "key": "g0D03gd2n6k",
        "type": "Featurette"
      },
      {
        "title": "What Possessed You",
        "key": "0AGrbExFCDc",
        "type": "Featurette"
      },
      {
        "title": "Extended Preview",
        "key": "R16ysWgt6oM",
        "type": "Clip"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.401014+00:00"
  },
  {
    "id": "movie-798362",
    "tmdb_id": 798362,
    "kind": "movie",
    "title": "The Marsh King''s Daughter",
    "release_date": "2023-09-28",
    "year": 2023,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 109,
    "genres": [
      "Thriller",
      "Crime",
      "Mystery"
    ],
    "moods": [],
    "director": "Neil Burger",
    "cast": [
      "Daisy Ridley",
      "Ben Mendelsohn",
      "Garrett Hedlund",
      "Caren Pistorius",
      "Brooklynn Prince",
      "Joey Carson",
      "Yanna McIntosh",
      "Gil Birmingham",
      "Joshua Peace",
      "Pamela MacDonald",
      "Dan Abramovici",
      "Sophia Walker"
    ],
    "poster": "/bcuEjrwhp5HgEUnFe5lc4xpEqzt.jpg",
    "backdrop": "/c7MRmF3LMiBWokedmdQl3roTUv2.jpg",
    "overview": "Helena, a woman living a seemingly ordinary life, hides a dark secret—her father is the infamous ''Marsh King'', the man who kept her and her mother captive in the wilderness for years. After a lifetime of trying to escape her past, Helena is forced to face her demons when her father unexpectedly escapes from prison.",
    "source_url": "https://www.themoviedb.org/movie/798362",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/798362-the-marsh-king-s-daughter/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/798362-the-marsh-king-s-daughter/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/6qPtM96UZkt3Bu4ZFPsDeHFWUZ2.png",
            "provider_id": 486,
            "provider_name": "Spectrum On Demand",
            "display_priority": 119
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "flatrate": [
          {
            "logo_path": "/1356slxu4QrHOMrEVDKHJXRo5sW.png",
            "provider_id": 2358,
            "provider_name": "Lionsgate+ Amazon Channel",
            "display_priority": 162
          },
          {
            "logo_path": "/dI7GHS1st3jWH8eW21x5YnJdUFN.png",
            "provider_id": 2754,
            "provider_name": "Howdy Amazon Channel",
            "display_priority": 371
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Official Trailer",
        "key": "FDnUVhLMqI0",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.395960+00:00"
  },
  {
    "id": "movie-840705",
    "tmdb_id": 840705,
    "kind": "movie",
    "title": "Blink Twice",
    "release_date": "2024-08-21",
    "year": 2024,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 103,
    "genres": [
      "Mystery",
      "Thriller",
      "Horror"
    ],
    "moods": [],
    "director": "Zoë Kravitz",
    "cast": [
      "Naomi Ackie",
      "Channing Tatum",
      "Alia Shawkat",
      "Christian Slater",
      "Simon Rex",
      "Adria Arjona",
      "Haley Joel Osment",
      "Liz Caribel Sierra",
      "Levon Hawke",
      "Trew Mullen",
      "Geena Davis",
      "Kyle MacLachlan"
    ],
    "poster": "/lZGOK0I2DJSRlEPNOAFTSNxSjDD.jpg",
    "backdrop": "/NqqLef2ITlK8olXT4iFuUXFwSh.jpg",
    "overview": "When tech billionaire Slater King meets cocktail waitress Frida at his fundraising gala, he invites her to join him and his friends on a dream vacation on his private island. But despite the epic setting, beautiful people, ever-flowing champagne, and late-night dance parties, Frida can sense that there’s something sinister hiding beneath the island’s lush façade.",
    "source_url": "https://www.themoviedb.org/movie/840705",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/840705-blink-twice/watch?locale=IN",
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          }
        ],
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/840705-blink-twice/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/6qPtM96UZkt3Bu4ZFPsDeHFWUZ2.png",
            "provider_id": 486,
            "provider_name": "Spectrum On Demand",
            "display_priority": 119
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Been Here Before",
        "key": "33uNI9OTdKQ",
        "type": "Clip"
      },
      {
        "title": "There Is Something Wrong With This Place",
        "key": "L7YeFnvJkRY",
        "type": "Clip"
      },
      {
        "title": "Dinner On The Island",
        "key": "hhYq1cZ3cKs",
        "type": "Clip"
      },
      {
        "title": "Crashing The Gala",
        "key": "58vH5eCQMY0",
        "type": "Clip"
      },
      {
        "title": "Power & Pleasure with Zöe Kravitz",
        "key": "3q1NJCaRKZc",
        "type": "Featurette"
      },
      {
        "title": "Wake Up – Official Clip",
        "key": "n-pZYAnrohs",
        "type": "Clip"
      },
      {
        "title": "On Location - Featurette",
        "key": "lCaMABNWjqE",
        "type": "Behind the Scenes"
      },
      {
        "title": "A Shocking Debut – Featurette",
        "key": "JeIzZBaVhjI",
        "type": "Behind the Scenes"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.486342+00:00"
  },
  {
    "id": "movie-843527",
    "tmdb_id": 843527,
    "kind": "movie",
    "title": "The Idea of You",
    "release_date": "2024-05-02",
    "year": 2024,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 116,
    "genres": [
      "Music",
      "Comedy",
      "Romance",
      "Drama"
    ],
    "moods": [
      "Happy",
      "Relaxed",
      "Romantic",
      "Alone"
    ],
    "director": "Michael Showalter",
    "cast": [
      "Anne Hathaway",
      "Nicholas Galitzine",
      "Ella Rubin",
      "Annie Mumolo",
      "Reid Scott",
      "Perry Mattfeld",
      "Jordan Aaron Hall",
      "Mathilda Gianopoulos",
      "Meg Millidge",
      "Cheech Manohar",
      "Raymond Cham Jr.",
      "Jaiden Anthony"
    ],
    "poster": "/Y5P4Q3q8nrruZ9aD3wXeJS2Plg.jpg",
    "backdrop": "/sI6uCeF8mUlZx22mFfHSi9W3XQ9.jpg",
    "overview": "40-year-old single mom Solène begins an unexpected romance with 24-year-old Hayes Campbell, the lead singer of August Moon, the hottest boy band on the planet. As they begin a whirlwind romance, it isn''t long before Hayes'' superstar status poses unavoidable challenges to their relationship, and Solène soon discovers that life in the glare of his spotlight might be more than she bargained for.",
    "source_url": "https://www.themoviedb.org/movie/843527",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/843527-the-idea-of-you/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 119,
            "provider_name": "Amazon Prime Video",
            "display_priority": 1
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 70
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/843527-the-idea-of-you/watch?locale=US",
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 9,
            "provider_name": "Amazon Prime Video",
            "display_priority": 4
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 201
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Anne Hathaway & Nicholas Galitzine’s Meet Cute - Clip",
        "key": "Usv7BVASWaE",
        "type": "Clip"
      },
      {
        "title": "Hayes and Solène Talk About Their Pasts",
        "key": "tPui0QyUono",
        "type": "Clip"
      },
      {
        "title": "Solène and Hayes'' Infamous Hotel Scene",
        "key": "gOAWLhNrjT4",
        "type": "Clip"
      },
      {
        "title": "Anne Hathaway and Nicholas Galitzine Have Some Recommendations",
        "key": "NYDJc6TLAPY",
        "type": "Featurette"
      },
      {
        "title": "Anne Hathaway and Nicholas Galitzine Answer Fan Questions",
        "key": "0G4daC57c7s",
        "type": "Featurette"
      },
      {
        "title": "The Best Outfits Since The Devil Wear''s Prada",
        "key": "_Zob5ifbjBw",
        "type": "Featurette"
      },
      {
        "title": "Anne Hathaway and Nicholas Galitzine Get Real With Each Other",
        "key": "dabPt2PoFbo",
        "type": "Featurette"
      },
      {
        "title": "Nicholas Galitzine and Anne Hathaway on Creating August Moon",
        "key": "NLsN5-5eLTE",
        "type": "Behind the Scenes"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.673454+00:00"
  },
  {
    "id": "movie-880067",
    "tmdb_id": 880067,
    "kind": "movie",
    "title": "Strung",
    "release_date": "2026-06-18",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 119,
    "genres": [
      "Mystery",
      "Thriller"
    ],
    "moods": [],
    "director": "Malcolm D. Lee",
    "cast": [
      "Chlöe Bailey",
      "Lynn Whitfield",
      "Lucien Laviscount",
      "Anna Diop",
      "Romy Woods",
      "Coco Jones",
      "Pardison Fontaine",
      "Lebo Mashile",
      "Langley Kirkwood",
      "Donna Biscoe",
      "Caellai-Joshua Hector",
      "Luke Volker"
    ],
    "poster": "/exO0gvoZUXERxUaejyDchobOvjD.jpg",
    "backdrop": "/3yQV8aUxMYeSCVF6R5Q6xcaMZsl.jpg",
    "overview": "A talented violinist''s prestigious new role as a music tutor for an enigmatic, elite family spirals into a psychological battle for her safety and sanity.",
    "source_url": "https://www.themoviedb.org/movie/880067",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/880067-strung/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/ledoS6EgdjTNq8F1e6wubUQer18.png",
            "provider_id": 2336,
            "provider_name": "JioHotstar",
            "display_priority": 3
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/880067-strung/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "flatrate": [
          {
            "logo_path": "/a1UIdq5BrkcAxnxcUhFsNbXnxeu.png",
            "provider_id": 386,
            "provider_name": "Peacock Premium",
            "display_priority": 16
          },
          {
            "logo_path": "/yrEwyMzEKdqAoGhaWUARtIxByol.png",
            "provider_id": 387,
            "provider_name": "Peacock Premium Plus",
            "display_priority": 213
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Watch at Home",
        "key": "Znwr4ZUW_0k",
        "type": "Clip"
      },
      {
        "title": "Official Trailer",
        "key": "DT_i0aq-vPs",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.699370+00:00"
  },
  {
    "id": "movie-922673",
    "tmdb_id": 922673,
    "kind": "movie",
    "title": "The Third Murder",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Malayalam",
    "original_language": "Malayalam",
    "edition_type": "original",
    "audio_languages": [
      "Malayalam"
    ],
    "spoken_languages": [
      "Malayalam"
    ],
    "runtime": null,
    "genres": [
      "Crime",
      "Thriller",
      "Mystery"
    ],
    "moods": [],
    "director": "Sunil Ibrahim",
    "cast": [
      "Vinay Forrt",
      "Saiju Kurup",
      "Indrans",
      "Ananya",
      "Leona Lishoy",
      "Fara Shibla",
      "Johny Antony",
      "Gibin Gopinath",
      "Anand Manmadhan",
      "Manikandan Pattambi",
      "Riyas Narmakala",
      "Maria Vincent"
    ],
    "poster": "/jNKwDvLdx81UqY4KVl0KybtSTqo.jpg",
    "backdrop": null,
    "overview": "",
    "source_url": "https://www.themoviedb.org/movie/922673",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:40.675123+00:00"
  },
  {
    "id": "movie-933260",
    "tmdb_id": 933260,
    "kind": "movie",
    "title": "The Substance",
    "release_date": "2024-09-07",
    "year": 2024,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 141,
    "genres": [
      "Horror",
      "Science Fiction"
    ],
    "moods": [],
    "director": "Coralie Fargeat",
    "cast": [
      "Demi Moore",
      "Margaret Qualley",
      "Dennis Quaid",
      "Edward Hamilton-Clark",
      "Gore Abrams",
      "Oscar Lesage",
      "Christian Erickson",
      "Robin Greer",
      "Tom Morton",
      "Hugo Diego Garcia",
      "Daniel Knight",
      "Jonathon Carley"
    ],
    "poster": "/lqoMzCcZYEFK729d6qzt349fB4o.jpg",
    "backdrop": "/bVSOgrxasVJF6V71T7v2KfBRSzu.jpg",
    "overview": "A fading celebrity decides to use a black market drug, a cell-replicating substance that temporarily creates a younger, better version of herself.",
    "source_url": "https://www.themoviedb.org/movie/933260",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/933260-the-substance/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "flatrate": [
          {
            "logo_path": "/k7iSlvgWzZuO4zU5PcBjhABMuia.png",
            "provider_id": 11,
            "provider_name": "MUBI",
            "display_priority": 9
          },
          {
            "logo_path": "/w1hl8HszsPf5aAGT0mVY0O6LYP4.png",
            "provider_id": 201,
            "provider_name": "MUBI Amazon Channel",
            "display_priority": 58
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/933260-the-substance/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "flatrate": [
          {
            "logo_path": "/64fLWeSyZ1KQZhIdvTdy4QHeWty.png",
            "provider_id": 1825,
            "provider_name": "HBO Max Amazon Channel",
            "display_priority": 11
          },
          {
            "logo_path": "/k7iSlvgWzZuO4zU5PcBjhABMuia.png",
            "provider_id": 11,
            "provider_name": "MUBI",
            "display_priority": 56
          },
          {
            "logo_path": "/w1hl8HszsPf5aAGT0mVY0O6LYP4.png",
            "provider_id": 201,
            "provider_name": "MUBI Amazon Channel",
            "display_priority": 85
          },
          {
            "logo_path": "/skypuy7SXuugIQeYg0IglmzoKaS.png",
            "provider_id": 1899,
            "provider_name": "HBO Max",
            "display_priority": 151
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Director Coralie Fargeat Dives Deep with Sean Evans on David Lynch & More",
        "key": "cBh97-obqKQ",
        "type": "Featurette"
      },
      {
        "title": "Inside the Screenplay",
        "key": "UMicrbtjFKU",
        "type": "Featurette"
      },
      {
        "title": "In Conversation with Demi Moore & \"Charlie''s Angels\"",
        "key": "KASLYEChinM",
        "type": "Featurette"
      },
      {
        "title": "Coralie Fargeat’s reaction on her Academy Award nomination for Best Director for The Substance",
        "key": "Wgfk_gtwvPA",
        "type": "Featurette"
      },
      {
        "title": "Making-Of Featurette",
        "key": "8H64HNvXrqU",
        "type": "Behind the Scenes"
      },
      {
        "title": "\"Especially not now...\"",
        "key": "s0vATsOGW1Y",
        "type": "Clip"
      },
      {
        "title": "\"We got you just a little something...\"",
        "key": "m53cJl9O7QY",
        "type": "Clip"
      },
      {
        "title": "Q&A with Coralie Fargeat & Guillermo del Toro",
        "key": "BKcMm5RG2M4",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.855276+00:00"
  },
  {
    "id": "movie-934644",
    "tmdb_id": 934644,
    "kind": "movie",
    "title": "Mistletoe Massacre",
    "release_date": "2026-09-29",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": null,
    "genres": [
      "Comedy",
      "Horror"
    ],
    "moods": [
      "Happy",
      "Relaxed"
    ],
    "director": "Lauren Francesca, Shawn C. Phillips",
    "cast": [
      "Bai Ling",
      "Tom Sizemore",
      "Todd Bridges",
      "Eugenia Kuzmina",
      "Lorelei Linklater",
      "Lauren Francesca",
      "Ken Davitian",
      "Ángel Salazar",
      "Bill Dawes",
      "Nicole Butler",
      "Shawn C. Phillips",
      "Donna Spangler"
    ],
    "poster": "/sznm5JQCWR6DJ4H1JKf70ZavAnv.jpg",
    "backdrop": null,
    "overview": "Marion Callevero has her guest list checked twice to host the company Christmas event, but gifts quickly turn to gore. This struggling staff has been invited to the party but no one will be returning home for the holidays.",
    "source_url": "https://www.themoviedb.org/movie/934644",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/934644-mistletoe-massacre/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [],
    "imported_at": "2026-10-02T07:14:40.873012+00:00"
  },
  {
    "id": "movie-937287",
    "tmdb_id": 937287,
    "kind": "movie",
    "title": "Challengers",
    "release_date": "2024-04-18",
    "year": 2024,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Romanian"
    ],
    "runtime": 132,
    "genres": [
      "Drama",
      "Romance"
    ],
    "moods": [
      "Alone",
      "Romantic"
    ],
    "director": "Luca Guadagnino",
    "cast": [
      "Zendaya",
      "Mike Faist",
      "Josh O''Connor",
      "Darnell Appling",
      "Bryan Doo",
      "Shane T Harris",
      "Nada Despotovich",
      "Joan Mcshane",
      "Chris Fowler",
      "Mary Joe Fernández",
      "A.J. Lister",
      "Connor Aulson"
    ],
    "poster": "/H6vke7zGiuLsz4v4RPeReb9rsv.jpg",
    "backdrop": "/tq8COKsI99Bivjd4CZIYVGoKcIx.jpg",
    "overview": "Tennis player turned coach Tashi has taken her husband, Art, and transformed him into a world-famous Major champion. To jolt him out of his recent losing streak, she signs him up for a \"Challenger\" event — close to the lowest level of pro tournament — where he finds himself standing across the net from his former best friend and Tashi''s former boyfriend.",
    "source_url": "https://www.themoviedb.org/movie/937287",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/937287-challengers/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 8
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 11
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/937287-challengers/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/6qPtM96UZkt3Bu4ZFPsDeHFWUZ2.png",
            "provider_id": 486,
            "provider_name": "Spectrum On Demand",
            "display_priority": 119
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 9,
            "provider_name": "Amazon Prime Video",
            "display_priority": 4
          }
        ]
      }
    },
    "videos": [
      {
        "title": "''Challengers'' | Scene at The Academy",
        "key": "yfivM28VOdk",
        "type": "Featurette"
      },
      {
        "title": "oh he SERVED 👀🎾",
        "key": "7Z5XPbJxSkI",
        "type": "Clip"
      },
      {
        "title": "Now Streaming - Prime Video",
        "key": "rpUlYM1i2mg",
        "type": "Teaser"
      },
      {
        "title": "Yes ma’am.",
        "key": "AlvJmX3E-OY",
        "type": "Clip"
      },
      {
        "title": "The TENSION in this ICONIC churro scene",
        "key": "YiGfzYQwIjQ",
        "type": "Clip"
      },
      {
        "title": "Video Diaries – A 10 Chapter Series",
        "key": "usOvkpu4pWU",
        "type": "Behind the Scenes"
      },
      {
        "title": "LA Surprise Sizzle",
        "key": "6PNKFeavf1A",
        "type": "Featurette"
      },
      {
        "title": "A Champion’s Style - Featurette",
        "key": "juj99U-hBeg",
        "type": "Behind the Scenes"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.968980+00:00"
  },
  {
    "id": "movie-954445",
    "tmdb_id": 954445,
    "kind": "movie",
    "title": "Yezhu Kadal Yezhu Malai",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "Tamil",
    "original_language": "Tamil",
    "edition_type": "original",
    "audio_languages": [
      "Tamil"
    ],
    "spoken_languages": [
      "Tamil"
    ],
    "runtime": 137,
    "genres": [
      "Drama",
      "Romance",
      "Fantasy"
    ],
    "moods": [
      "Alone",
      "Romantic"
    ],
    "director": "Ram",
    "cast": [
      "Nivin Pauly",
      "Anjali",
      "Soori",
      "Ravi Mariya",
      "N. Azhagamperumal"
    ],
    "poster": "/wdWQA1IVCYiTTEZMSnWl1tzhBd3.jpg",
    "backdrop": "/iipz8h0FT6pKI29A6DfRunYuLok.jpg",
    "overview": "Caught between family duty and romantic love, a young man faces an impossible choice.",
    "source_url": "https://www.themoviedb.org/movie/954445",
    "providers": {},
    "videos": [
      {
        "title": "Yezhu Kadal Yezhu Malai-Glimpse of Immortal Love",
        "key": "g50_PECZ17o",
        "type": "Clip"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.856975+00:00"
  },
  {
    "id": "movie-977942",
    "tmdb_id": 977942,
    "kind": "movie",
    "title": "The Uprising",
    "release_date": "2026-09-10",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 128,
    "genres": [
      "History",
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Paul Greengrass",
    "cast": [
      "Andrew Garfield",
      "Jamie Bell",
      "Stephen Dillane",
      "Woody Norman",
      "Tom Hollander",
      "Cosmo Jarvis",
      "Thomasin McKenzie",
      "Jonny Lee Miller",
      "Katherine Waterston",
      "Stanley Townsend",
      "Sky Yang",
      "Dónal Finn"
    ],
    "poster": "/7TUl15TOsIvndKlgMWTtLgtEzZP.jpg",
    "backdrop": "/y0reRTsewsPh0ePtgvDeLIsb5Wk.jpg",
    "overview": "As war and plague devastate 14th-century England, a humble peasant ignites a rebellion, uniting an army of commoners to defy the King’s might in a desperate fight for justice and survival.",
    "source_url": "https://www.themoviedb.org/movie/977942",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/977942-the-uprising/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Andrew Garfield on History, Violence & Rebellion - Bonus Feature",
        "key": "NCXXGB4sJUs",
        "type": "Featurette"
      },
      {
        "title": "In Cinemas Everywhere October 9",
        "key": "FqnU23PZehE",
        "type": "Behind the Scenes"
      },
      {
        "title": "Andrew Garfield Leads The Rebellion - Extended Preview",
        "key": "UUtU-3RBVpw",
        "type": "Clip"
      },
      {
        "title": "In Cinemas Everywhere October 9",
        "key": "VWeSyZFcJRw",
        "type": "Teaser"
      },
      {
        "title": "Prop Shop",
        "key": "zIgwl5-OVxc",
        "type": "Featurette"
      },
      {
        "title": "Clip",
        "key": "6TX3GGh1Lec",
        "type": "Clip"
      },
      {
        "title": "In UK Cinemas Everywhere October 9",
        "key": "j0hAQcqx4_E",
        "type": "Teaser"
      },
      {
        "title": "\"Theirs Or His\" Official Clip",
        "key": "sCFX-c_prKw",
        "type": "Clip"
      }
    ],
    "imported_at": "2026-10-02T07:14:40.934601+00:00"
  },
  {
    "id": "movie-1019939",
    "tmdb_id": 1019939,
    "kind": "movie",
    "title": "Hundreds of Beavers",
    "release_date": "2024-01-26",
    "year": 2024,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 108,
    "genres": [
      "Comedy",
      "Adventure",
      "Action"
    ],
    "moods": [
      "Happy",
      "Relaxed",
      "High energy"
    ],
    "director": "Mike Cheslik",
    "cast": [
      "Ryland Brickson Cole Tews",
      "Olivia Graves",
      "Doug Mancheski",
      "Wes Tank",
      "Luis Rico",
      "Brendan Steere",
      "Jon Truei",
      "Jay Brown",
      "Jason Hoerchner",
      "Stephen Cervantes",
      "Max Hey",
      "Erick West"
    ],
    "poster": "/jBg64OA2QEWL0zaOFMoAGipeGjJ.jpg",
    "backdrop": "/krN2V7leYVBp6dOLzP11sM44eNb.jpg",
    "overview": "In the 19th century, a drunken applejack salesman must go from zero to hero and become North America''s greatest fur trapper by defeating hundreds of beavers.",
    "source_url": "https://www.themoviedb.org/movie/1019939",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1019939-hundreds-of-beavers/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/mwGw3KrIZxnACdeojp2a5cO41hi.png",
            "provider_id": 2736,
            "provider_name": "Brew",
            "display_priority": 18
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/pxmDUtLdaSCek4LUwme4h7wfsC9.png",
            "provider_id": 2565,
            "provider_name": "MovieMe",
            "display_priority": 343
          }
        ],
        "free": [
          {
            "logo_path": "/cltb8XKan9ierp23ItPmCOcVLRa.png",
            "provider_id": 191,
            "provider_name": "Kanopy",
            "display_priority": 35
          },
          {
            "logo_path": "/gtjNBzAoGgUtYzt0UKXmwG34WWL.png",
            "provider_id": 212,
            "provider_name": "Hoopla",
            "display_priority": 36
          },
          {
            "logo_path": "/dNF4vWhF3TduWvOyfVxEyTqSNRl.png",
            "provider_id": 2409,
            "provider_name": "Fawesome",
            "display_priority": 143
          }
        ],
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 9,
            "provider_name": "Amazon Prime Video",
            "display_priority": 4
          },
          {
            "logo_path": "/3wF8xISfVlcrc8X3jaa3uMUFGAr.png",
            "provider_id": 257,
            "provider_name": "fuboTV",
            "display_priority": 10
          },
          {
            "logo_path": "/mfbhzQwmQKjm7bLZPF5CTeu3Ilc.png",
            "provider_id": 2383,
            "provider_name": "Philo",
            "display_priority": 17
          },
          {
            "logo_path": "/mwGw3KrIZxnACdeojp2a5cO41hi.png",
            "provider_id": 2736,
            "provider_name": "Brew",
            "display_priority": 18
          },
          {
            "logo_path": "/k7iSlvgWzZuO4zU5PcBjhABMuia.png",
            "provider_id": 11,
            "provider_name": "MUBI",
            "display_priority": 56
          },
          {
            "logo_path": "/w1hl8HszsPf5aAGT0mVY0O6LYP4.png",
            "provider_id": 201,
            "provider_name": "MUBI Amazon Channel",
            "display_priority": 85
          },
          {
            "logo_path": "/pqV8nzIxmOKVDsDrQ5wCPYuSM5P.png",
            "provider_id": 199,
            "provider_name": "Fandor Amazon Channel",
            "display_priority": 89
          },
          {
            "logo_path": "/c1dWUx3AwvoZ13meOTQSDEBonZD.png",
            "provider_id": 1960,
            "provider_name": "Midnight Pulp",
            "display_priority": 163
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 201
          },
          {
            "logo_path": "/uqAgFY1AoqdcsDVLzMCpoQqzJ2u.png",
            "provider_id": 2367,
            "provider_name": "Midnight Pulp Amazon Channel",
            "display_priority": 234
          },
          {
            "logo_path": "/mkikn40hHk3K3Xis19dnzyRnHBB.png",
            "provider_id": 2704,
            "provider_name": "Cineverse Amazon Channel",
            "display_priority": 361
          },
          {
            "logo_path": "/uVhUzKH7taAxHZGrRMZ4IqIbQxe.png",
            "provider_id": 529,
            "provider_name": "ARROW",
            "display_priority": 362
          }
        ],
        "ads": [
          {
            "logo_path": "/b7uhrYJtAe7b1ieJGg705vTbwrX.png",
            "provider_id": 207,
            "provider_name": "The Roku Channel",
            "display_priority": 29
          },
          {
            "logo_path": "/fN4czqaMQNLeF6sSSIjGbAWzvwK.png",
            "provider_id": 300,
            "provider_name": "Pluto TV",
            "display_priority": 72
          },
          {
            "logo_path": "/gqaJWT5oFiJyVDojVLYRSFPbhQ1.png",
            "provider_id": 235,
            "provider_name": "YouTube Free",
            "display_priority": 95
          },
          {
            "logo_path": "/rqCIpmrCBpnL6oliak6E1mrq5DD.png",
            "provider_id": 1957,
            "provider_name": "Cineverse",
            "display_priority": 160
          },
          {
            "logo_path": "/9dEuvA8wg5TSeFBZlPxSVxFdimJ.png",
            "provider_id": 73,
            "provider_name": "Tubi TV",
            "display_priority": 346
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/mwGw3KrIZxnACdeojp2a5cO41hi.png",
            "provider_id": 2736,
            "provider_name": "Brew",
            "display_priority": 18
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Mark Kermode reviews Hundreds of Beavers",
        "key": "wV27p8ZBOyo",
        "type": "Featurette"
      },
      {
        "title": "A Quick Synopsis",
        "key": "jBjhpYNES_M",
        "type": "Teaser"
      },
      {
        "title": "Hundreds of Beavers are Coming to a Theater Near You",
        "key": "9PmzOJ-n2Y4",
        "type": "Teaser"
      },
      {
        "title": "BEAVER BELIEVERS",
        "key": "rKHXGZQfQEw",
        "type": "Featurette"
      },
      {
        "title": "WE TACKLE BEAVERS",
        "key": "J500556CLf0",
        "type": "Featurette"
      },
      {
        "title": "Official Trailer",
        "key": "Dm5XHpQZvek",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.087236+00:00"
  },
  {
    "id": "movie-1023922",
    "tmdb_id": 1023922,
    "kind": "movie",
    "title": "MaXXXine",
    "release_date": "2024-07-04",
    "year": 2024,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 103,
    "genres": [
      "Horror"
    ],
    "moods": [],
    "director": "Ti West",
    "cast": [
      "Mia Goth",
      "Elizabeth Debicki",
      "Moses Sumney",
      "Michelle Monaghan",
      "Bobby Cannavale",
      "Halsey",
      "Lily Collins",
      "Giancarlo Esposito",
      "Kevin Bacon",
      "Charley Rowan McCain",
      "Simon Prast",
      "Deborah Geffner"
    ],
    "poster": "/ArvoFK6nlouZRxYmtIOUzKIrg90.jpg",
    "backdrop": "/viKEEaaCaZ0hZ2nGuvIEozlLooL.jpg",
    "overview": "In 1980s Hollywood, adult film star and aspiring actress Maxine Minx finally gets her big break. But as a mysterious killer stalks the starlets of Hollywood, a trail of blood threatens to reveal her sinister past.",
    "source_url": "https://www.themoviedb.org/movie/1023922",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1023922-maxxxine/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/ledoS6EgdjTNq8F1e6wubUQer18.png",
            "provider_id": 2336,
            "provider_name": "JioHotstar",
            "display_priority": 3
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1023922-maxxxine/watch?locale=US",
        "ads": [
          {
            "logo_path": "/b7uhrYJtAe7b1ieJGg705vTbwrX.png",
            "provider_id": 207,
            "provider_name": "The Roku Channel",
            "display_priority": 29
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          },
          {
            "logo_path": "/1gC0K43JMyMtVpqczxvwBp0pkxn.png",
            "provider_id": 2077,
            "provider_name": "Plex Channel",
            "display_priority": 127
          }
        ],
        "free": [
          {
            "logo_path": "/dNF4vWhF3TduWvOyfVxEyTqSNRl.png",
            "provider_id": 2409,
            "provider_name": "Fawesome",
            "display_priority": 143
          }
        ],
        "flatrate": [
          {
            "logo_path": "/44uAnmSqvA4yBOdbPWN8YgQHjWm.png",
            "provider_id": 15,
            "provider_name": "Hulu",
            "display_priority": 2
          },
          {
            "logo_path": "/64fLWeSyZ1KQZhIdvTdy4QHeWty.png",
            "provider_id": 1825,
            "provider_name": "HBO Max Amazon Channel",
            "display_priority": 11
          },
          {
            "logo_path": "/skypuy7SXuugIQeYg0IglmzoKaS.png",
            "provider_id": 1899,
            "provider_name": "HBO Max",
            "display_priority": 151
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/6qPtM96UZkt3Bu4ZFPsDeHFWUZ2.png",
            "provider_id": 486,
            "provider_name": "Spectrum On Demand",
            "display_priority": 119
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Maxine Meets The Private Investigator On Her Case",
        "key": "-CfpsnihkKo",
        "type": "Clip"
      },
      {
        "title": "Maxine Tries to Tell Her Lawyer a Secret",
        "key": "OOBatjaCS58",
        "type": "Clip"
      },
      {
        "title": "The Psycho House Pursuit",
        "key": "WnPRb-Vjimk",
        "type": "Clip"
      },
      {
        "title": "Maxine Suffocates In Her Cast",
        "key": "ChEjzatya28",
        "type": "Clip"
      },
      {
        "title": "Maxine''s Audition",
        "key": "oINRuZEpFKk",
        "type": "Clip"
      },
      {
        "title": "✨The stars of #MaXXXine✨",
        "key": "ImcajmGIPKs",
        "type": "Featurette"
      },
      {
        "title": "\"Killer Review\"",
        "key": "o8EzHQ1uI_k",
        "type": "Teaser"
      },
      {
        "title": "The cast of MaXXXine at the premiere",
        "key": "iXDNlxw5nMs",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.090899+00:00"
  },
  {
    "id": "movie-1078817",
    "tmdb_id": 1078817,
    "kind": "movie",
    "title": "May Contain: My Life",
    "release_date": "2026-05-22",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 78,
    "genres": [
      "Drama",
      "Documentary"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Jennifer Greenstreet",
    "cast": [
      "Jerome Bettis",
      "Hannah Brown",
      "Catherine Brown",
      "Riya Gupta",
      "Ruchi Gupta",
      "Dina Hawthorne",
      "Giles Kearns",
      "Mandi Kearns",
      "Owen Osborne",
      "Anna Stover",
      "August Maturo",
      "Ava Kolker"
    ],
    "poster": "/7jegbmW4bYvZr8SKQr8PnGcoXOT.jpg",
    "backdrop": "/idDNpPQoKRZCtQtrRCgotX9Xesi.jpg",
    "overview": "The May Contain Films offers powerful documentary films that share the unfiltered stories of kids and families living with food allergies—a journey that''s as invisible as it is life-changing.",
    "source_url": "https://www.themoviedb.org/movie/1078817",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1078817-may-contain-my-life/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          }
        ]
      }
    },
    "videos": [],
    "imported_at": "2026-10-02T07:14:41.195749+00:00"
  },
  {
    "id": "movie-1140521",
    "tmdb_id": 1140521,
    "kind": "movie",
    "title": "The Magic Faraway Tree",
    "release_date": "2026-03-26",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 110,
    "genres": [
      "Adventure",
      "Family",
      "Fantasy"
    ],
    "moods": [
      "High energy",
      "Happy"
    ],
    "director": "Ben Gregor",
    "cast": [
      "Billie Gadsdon",
      "Nicola Coughlan",
      "Delilah Bennett-Cardy",
      "Phoenix Laroche",
      "Nonso Anozie",
      "Andrew Garfield",
      "Rebecca Ferguson",
      "Claire Foy",
      "Jessica Gunning",
      "Dustin Demri-Burns",
      "Jennifer Saunders",
      "Simon Farnaby"
    ],
    "poster": "/udXvLxC5gAqN8SinemyFBEcHpTf.jpg",
    "backdrop": "/3o7t1gF0wbXAtELCkIcYyPXoIxA.jpg",
    "overview": "A modern family relocates to the countryside where the children discover a magical tree with eccentric residents. They''re transported to fantastical lands, rekindling their family bond through adventures.",
    "source_url": "https://www.themoviedb.org/movie/1140521",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1140521-the-magic-faraway-tree/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Meet The Birthday Elves",
        "key": "VlCvRXXKExE",
        "type": "Clip"
      },
      {
        "title": "Fran Discovers The Magic Faraway Tree",
        "key": "rjFLLCYNaxg",
        "type": "Clip"
      },
      {
        "title": "In Cinemas Everywhere NOW",
        "key": "bxWxrEsdWqQ",
        "type": "Teaser"
      },
      {
        "title": "In Cinemas Everywhere NOW",
        "key": "3vvek1-qIvo",
        "type": "Teaser"
      },
      {
        "title": "In Cinemas Everywhere 27 March",
        "key": "JwFY341uTpE",
        "type": "Teaser"
      },
      {
        "title": "In Cinemas Everywhere Friday",
        "key": "wGGuodWFIxU",
        "type": "Behind the Scenes"
      },
      {
        "title": "In Cinemas Everywhere 27 March",
        "key": "PneOcY86ww0",
        "type": "Teaser"
      },
      {
        "title": "In Cinemas Everywhere 27 March",
        "key": "ujP6Z8Oour4",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.225076+00:00"
  },
  {
    "id": "movie-1185806",
    "tmdb_id": 1185806,
    "kind": "movie",
    "title": "PAW Patrol: The Dino Movie",
    "release_date": "2026-07-23",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 88,
    "genres": [
      "Animation",
      "Adventure",
      "Family",
      "Fantasy",
      "Comedy"
    ],
    "moods": [
      "Relaxed",
      "High energy",
      "Happy"
    ],
    "director": "Cal Brunker",
    "cast": [
      "Carter Young",
      "Mckenna Grace",
      "Terry Crews",
      "Meredith MacNeill",
      "Ron Pardo",
      "Jennifer Hudson",
      "Hayden Chemberlen",
      "Fortune Feimster",
      "Jameela Jamil",
      "Rain Janjua",
      "Bill Nye",
      "Paris Hilton"
    ],
    "poster": "/qnin56Syy5rbG7KCaxWY7SPuy6p.jpg",
    "backdrop": "/6TSxLmwT7j1ugtKi8NyMmdzWAGj.jpg",
    "overview": "The Paw Patrol lands on a mysterious dinosaur island after a storm, where they meet Rex, a stranded pup. When Humdinger''s reckless mining triggers a volcano, the team faces their biggest rescue mission yet to save the island.",
    "source_url": "https://www.themoviedb.org/movie/1185806",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1185806-paw-patrol-the-dino-movie/watch?locale=US",
        "rent": [
          {
            "logo_path": "/aJXLTvX11u4fBLMPRVJZVKkLYHP.png",
            "provider_id": 2285,
            "provider_name": "JustWatch TV",
            "display_priority": 7
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Get your paws into this! Visit PAW Patrol''s Ultimate Dino Dig at Westfield Hurstville this weekend",
        "key": "MF-oZYGW70Q",
        "type": "Featurette"
      },
      {
        "title": "Grab the Marshall to your Chase, because PAW Patrol is coming to cinemas TOMORROW!",
        "key": "WrdCAjtCQCE",
        "type": "Featurette"
      },
      {
        "title": "Real Dog Reaction",
        "key": "jAbAiG6Fc48",
        "type": "Featurette"
      },
      {
        "title": "Best Marshall Moment",
        "key": "ZUxbGF-MRQE",
        "type": "Teaser"
      },
      {
        "title": "Two Tickets",
        "key": "48kgDsLpro8",
        "type": "Featurette"
      },
      {
        "title": "Snacking Rhubarb",
        "key": "V6m6fXH-elI",
        "type": "Featurette"
      },
      {
        "title": "Dog Reaction",
        "key": "317MCgBLlHE",
        "type": "Featurette"
      },
      {
        "title": "Rhubarb and Dog",
        "key": "wwlsGHxGyDs",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.448402+00:00"
  },
  {
    "id": "movie-1193128",
    "tmdb_id": 1193128,
    "kind": "movie",
    "title": "I Was a Stranger",
    "release_date": "2025-12-31",
    "year": 2025,
    "language": "Arabic",
    "original_language": "Arabic",
    "edition_type": "original",
    "audio_languages": [
      "Arabic"
    ],
    "spoken_languages": [
      "Arabic",
      "English",
      "Greek"
    ],
    "runtime": 103,
    "genres": [
      "Drama",
      "Thriller"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Brandt Andersen",
    "cast": [
      "Yasmine Al Massri",
      "Yahya Mahayni",
      "Omar Sy",
      "Ziad Bakri",
      "Constantine Markoulakis",
      "Jason Beghe",
      "Ayman Samman",
      "Massa Daoud",
      "Angeliki Papoulia",
      "Saleh Bakri",
      "Jay Abdo",
      "Vicky Papadopoulou"
    ],
    "poster": "/RBIrEveMOIy5Kxg2WzgMnCIhaN.jpg",
    "backdrop": "/yTYbKHC3f32iCNvdfvGblnPvJ6U.jpg",
    "overview": "A Syrian doctor and her daughter flee Aleppo, setting off a chain of events that binds five strangers together. A smuggler, a soldier, a poet, and a coast guard captain collide in a crisis that tests their courage, their choices, and their humanity.",
    "source_url": "https://www.themoviedb.org/movie/1193128",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1193128/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "flatrate": [
          {
            "logo_path": "/pusUxS9dP5VK7HkN8SLf2wnP9gm.png",
            "provider_id": 1956,
            "provider_name": "Angel Studios",
            "display_priority": 159
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "The Least Of These",
        "key": "vdvpueYg-rA",
        "type": "Teaser"
      },
      {
        "title": "Are They Related",
        "key": "Cxyrj92mEfc",
        "type": "Clip"
      },
      {
        "title": "Where Should They Go",
        "key": "MG6eTQU5-k8",
        "type": "Clip"
      },
      {
        "title": "Why Won''t He Open The Trunk",
        "key": "Nym5JO8cUq4",
        "type": "Clip"
      },
      {
        "title": "Who Are They Hiding From",
        "key": "PnXfxdiFzmk",
        "type": "Clip"
      },
      {
        "title": "Can She Save Them Both",
        "key": "ZDdMeGomtmE",
        "type": "Clip"
      },
      {
        "title": "A Rough Water Rescue",
        "key": "Hyo7xfvV3fM",
        "type": "Clip"
      },
      {
        "title": "Every Frame A Painting | The Art Of I Was a Stranger",
        "key": "L1bAZVsqz9s",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.473412+00:00"
  },
  {
    "id": "movie-1193550",
    "tmdb_id": 1193550,
    "kind": "movie",
    "title": "California Schemin''",
    "release_date": "2026-04-10",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 107,
    "genres": [
      "Music",
      "Comedy",
      "Drama"
    ],
    "moods": [
      "Happy",
      "Relaxed",
      "Alone"
    ],
    "director": "James McAvoy",
    "cast": [
      "Séamus McLean Ross",
      "Samuel Bottomley",
      "Lucy Halliday",
      "Rebekah Murrell",
      "James McAvoy",
      "Jennifer Winn",
      "David Witts",
      "Sonny Poon Tip",
      "Amber Anderson",
      "Tayla Kovacevic-Ebong",
      "Nick Preston",
      "James Harkness"
    ],
    "poster": "/2tYRbCPZVQD1AjZ6YGMRx71lbDU.jpg",
    "backdrop": "/lsNYBdtXxmCjm9zZ4jrJtKmMNJZ.jpg",
    "overview": "After being ridiculed for their Scottish accents, two ambitious musicians reinvent themselves as American rappers and fool the British music industry into a lucrative record deal, only for their elaborate lie to unravel under the weight of instant fame.",
    "source_url": "https://www.themoviedb.org/movie/1193550",
    "providers": {},
    "videos": [
      {
        "title": "Sneak Peek",
        "key": "kW0BnRMsR7k",
        "type": "Clip"
      },
      {
        "title": "Remix in American - Film Clip",
        "key": "MfdWb8dsSwo",
        "type": "Clip"
      },
      {
        "title": "First Audition - Film Clip",
        "key": "G7oBrvcrtYk",
        "type": "Clip"
      },
      {
        "title": "James McAvoy''s First Acting Moment and Directing His First Film",
        "key": "SSiZskevW6o",
        "type": "Featurette"
      },
      {
        "title": "10\" Lying + James Intro",
        "key": "GIa-m2yP2tw",
        "type": "Teaser"
      },
      {
        "title": "James McAvoy Shares His Cinematic Inspirations",
        "key": "aoi4I8fQOIU",
        "type": "Featurette"
      },
      {
        "title": "James McAvoy at the London premiere of California Schemin''",
        "key": "QHs69cpe5OU",
        "type": "Featurette"
      },
      {
        "title": "The Cast Play Imposter (Irn-Bru Edition)",
        "key": "tqjzkEntG94",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.428652+00:00"
  },
  {
    "id": "movie-1204680",
    "tmdb_id": 1204680,
    "kind": "movie",
    "title": "Coyote vs. Acme",
    "release_date": "2026-08-17",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 103,
    "genres": [
      "Comedy",
      "Adventure",
      "Family"
    ],
    "moods": [
      "Happy",
      "Relaxed",
      "High energy"
    ],
    "director": "Dave Green",
    "cast": [
      "Will Forte",
      "Lana Condor",
      "John Cena",
      "Tone Bell",
      "Martha Kelly",
      "Luis Guzmán",
      "P.J. Byrne",
      "John Early",
      "Nancy Linehan Charles",
      "Kenneth Choi",
      "Ernie Vigil",
      "Eric Bauza"
    ],
    "poster": "/kYDCl2y0VPvhT5eYWbMRInPoB03.jpg",
    "backdrop": "/viZqGq9TNvQ5uXSD4ahg2RpRONT.jpg",
    "overview": "After Acme products fail him one too many times in his dogged pursuit of the Roadrunner, Wile E. Coyote decides to hire a billboard lawyer to sue the Acme Corporation.",
    "source_url": "https://www.themoviedb.org/movie/1204680",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1204680-coyote-vs-acme/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Epic Downtown Chase",
        "key": "nixlugAqDsg",
        "type": "Clip"
      },
      {
        "title": "Roadrunner Defends Coyote in Court",
        "key": "tYAwqMllaMg",
        "type": "Clip"
      },
      {
        "title": "Coyote CHASES Roadrunner with the WORST ACME Products",
        "key": "qc4dhTYispY",
        "type": "Clip"
      },
      {
        "title": "Happy Birthday Wile E Coyote",
        "key": "qdZf3jYcpCI",
        "type": "Teaser"
      },
      {
        "title": "Box Office Performance Update",
        "key": "tcyk99G27tQ",
        "type": "Featurette"
      },
      {
        "title": "Painted Tunnel Injury?",
        "key": "HJvgSk8oLls",
        "type": "Featurette"
      },
      {
        "title": "Falling Piano Injury?",
        "key": "1Pn_qCGF9Cc",
        "type": "Featurette"
      },
      {
        "title": "We tink we taw you heading to see Coyote Vs. Acme over Labor Day weekend!",
        "key": "eQcD2wwfBZE",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.468452+00:00"
  },
  {
    "id": "movie-1212763",
    "tmdb_id": 1212763,
    "kind": "movie",
    "title": "Evil Dead Burn",
    "release_date": "2026-07-07",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "French"
    ],
    "runtime": 110,
    "genres": [
      "Horror"
    ],
    "moods": [],
    "director": "Sébastien Vaniček",
    "cast": [
      "Souheila Yacoub",
      "Tandi Wright",
      "Hunter Doohan",
      "Luciane Buchanan",
      "Erroll Shand",
      "Maude Davey",
      "George Pullar",
      "Greta van den Brink",
      "Keanu Karim",
      "Victory Ndukwe",
      "Tapiwa Soropa",
      "Lara Macgregor"
    ],
    "poster": "/uRxrNXQWkHoENm3nwVOZDYSCx2F.jpg",
    "backdrop": "/o0jkkpcN81QqSl8DMLScBCXyUH9.jpg",
    "overview": "After her husband''s abrupt death, Alice seeks solace with his remaining family — descendants of a leading researcher on demonic possession. As her in-laws transform one by one into creatures that feed on fear, she comes to discover that the vows she took in life survive even in death.",
    "source_url": "https://www.themoviedb.org/movie/1212763",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1212763-evil-dead-burn/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1212763-evil-dead-burn/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "The Ultimate One-Take - Behind The Scenes",
        "key": "0Kgwgi_dkKw",
        "type": "Behind the Scenes"
      },
      {
        "title": "Deadite Girlfriend Attack - Movie Scene",
        "key": "hVuytq45scY",
        "type": "Clip"
      },
      {
        "title": "Line Of Terror - Movie Clip",
        "key": "1CIIL1aXS1M",
        "type": "Clip"
      },
      {
        "title": "Making Gore Look Real - Behind The Scenes",
        "key": "uPr8VF2nw9Q",
        "type": "Behind the Scenes"
      },
      {
        "title": "Car Seat to the Head - Movie Clip",
        "key": "YoBHbHKRG38",
        "type": "Clip"
      },
      {
        "title": "Alive in the Coffin Morgue Scene",
        "key": "-ajBNYLPEwY",
        "type": "Clip"
      },
      {
        "title": "Creating Deadites - Behind The Scenes",
        "key": "8I-Me4cJ34M",
        "type": "Behind the Scenes"
      },
      {
        "title": "The Deadite Smile - Movie Clip",
        "key": "I8wUK6cjh4U",
        "type": "Clip"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.791730+00:00"
  },
  {
    "id": "movie-1220538",
    "tmdb_id": 1220538,
    "kind": "movie",
    "title": "Pooja Meri Jaan",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Hindi",
    "original_language": "Hindi",
    "edition_type": "original",
    "audio_languages": [
      "Hindi"
    ],
    "spoken_languages": [
      "Hindi"
    ],
    "runtime": 117,
    "genres": [
      "Thriller",
      "Crime",
      "Romance"
    ],
    "moods": [
      "Romantic"
    ],
    "director": "Navjot Gulati",
    "cast": [
      "Mrunal Thakur",
      "Huma Qureshi",
      "Vikram Singh Chauhan",
      "Vijay Raaz",
      "Sunita Rajwar",
      "Rajesh Jais",
      "Suparna Marwah",
      "Chaitanya Vyas",
      "Nikhil Angrish",
      "Madhu Sachdeva"
    ],
    "poster": "/g6JmYwvEopRlHCV1NykM5NjSPrw.jpg",
    "backdrop": "/anwB9RlA2haerdblfBcl5OH9gtr.jpg",
    "overview": "After Pooja rejects Aniket’s romantic advances, his subsequent death by suicide leaves her facing accusations. As lawyer and friend Sana investigates the circumstances surrounding the incident, questions of obsession, consent, responsibility and the truth behind Pooja’s relationship with Aniket begin to emerge.",
    "source_url": "https://www.themoviedb.org/movie/1220538",
    "providers": {},
    "videos": [
      {
        "title": "Pooja Meri Jaan | Official Trailer | Zee 5 Original | Mrunal Thakur, Huma Q, Vikram C | Pre 2nd Oct",
        "key": "urDzsrt17IQ",
        "type": "Trailer"
      },
      {
        "title": "Pooja Meri Jaan | Official Teaser | Hindi Zee 5 Original Film | Huma Q, Mrunal T | Premieres 2nd Oct",
        "key": "Mvy-vBSGDgU",
        "type": "Teaser"
      },
      {
        "title": "Pooja Meri Jaan | Official Teaser | Hindi Zee 5 Original Film | Huma Q, Mrunal T | Coming Soon",
        "key": "4CkyV7dqE98",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.719874+00:00"
  },
  {
    "id": "movie-1240889",
    "tmdb_id": 1240889,
    "kind": "movie",
    "title": "Teenage Sex and Death at Camp Miasma",
    "release_date": "2026-08-06",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 112,
    "genres": [
      "Comedy",
      "Horror",
      "Romance"
    ],
    "moods": [
      "Happy",
      "Relaxed",
      "Romantic"
    ],
    "director": "Jane Schoenbrun",
    "cast": [
      "Hannah Einbinder",
      "Gillian Anderson",
      "Amanda Fix",
      "Arthur Conti",
      "Eva Victor",
      "Zach Cherry",
      "Sarah Sherman",
      "Patrick Fischler",
      "Dylan Baker",
      "Jasmin Savoy Brown",
      "Kevin McDonald",
      "Quintessa Swindell"
    ],
    "poster": "/6Q6Zo6GNXMLP600OJSh6MhW21um.jpg",
    "backdrop": "/d1n2ySWSanU34eEsluRjfrjRq52.jpg",
    "overview": "After years of slapdash sequels, the Camp Miasma franchise is handed over to an enthusiastic young director for resurrection. But when she visits the original’s star, a now-reclusive actress shrouded in mystery, the two women fall into a blood-soaked world of desire, fear, and delirium.",
    "source_url": "https://www.themoviedb.org/movie/1240889",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1240889-teenage-sex-and-death-at-camp-miasma/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Memory Lane with Jane Schoenbrun, Gillian Anderson &  Hannah Einbinder",
        "key": "qYB4lFaVq-8",
        "type": "Featurette"
      },
      {
        "title": "Director Jane Schoenbrun on How Hannah Einbinder Elevated Camp Miasma",
        "key": "JaeK3VOD5mY",
        "type": "Featurette"
      },
      {
        "title": "Interview with director Jane Schoenbrun",
        "key": "weohMkSjuMA",
        "type": "Featurette"
      },
      {
        "title": "There was blood at the Curzon Soho screening",
        "key": "wy-KYZZxGMw",
        "type": "Featurette"
      },
      {
        "title": "MIASMANIA. The phenomenon is spreading.",
        "key": "Uk-3SqojO88",
        "type": "Featurette"
      },
      {
        "title": "At 96% on Rotten Tomatoes, CAMP MIASMA is the best reviewed horror film of the year.",
        "key": "ksSRxDEZmW0",
        "type": "Teaser"
      },
      {
        "title": "Fall into a world of desire and delirium.",
        "key": "rp3jevFe2xA",
        "type": "Teaser"
      },
      {
        "title": "Picture Perfect with Hannah Einbinder & Gillian Anderson",
        "key": "b88wDCiK-Dc",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.767804+00:00"
  },
  {
    "id": "movie-1244523",
    "tmdb_id": 1244523,
    "kind": "movie",
    "title": "Beware Boiúna",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Portuguese"
    ],
    "runtime": 104,
    "genres": [
      "Horror",
      "Thriller"
    ],
    "moods": [],
    "director": "Mike P. Nelson",
    "cast": [
      "Logan Marshall-Green",
      "Kiana Madeira",
      "Jessica Rothe",
      "Jackson Bews",
      "Juan Pablo Shuk",
      "Will Close",
      "Vicente Peña",
      "Jaime Newball",
      "Mateo Moreno",
      "Nelson Camayo",
      "Christophe de Geest"
    ],
    "poster": "/tENVMxKvOkslv8kagVNdIEQ13RT.jpg",
    "backdrop": "/9nU0FKNefmhbgi2xXlvZchZsqwm.jpg",
    "overview": "Deep in the Amazon, a medical mission spirals into a fight for survival when Boiúna, a colossal ancient predator, awakens to reclaim her domain. In the jungle where nature holds absolute power, she decides who lives and who dies.",
    "source_url": "https://www.themoviedb.org/movie/1244523",
    "providers": {},
    "videos": [
      {
        "title": "Final Trailer",
        "key": "MQKqgFVU4dQ",
        "type": "Trailer"
      },
      {
        "title": "‘Grab Onto Something’ Official Clip",
        "key": "33Cd8y4BHbM",
        "type": "Clip"
      },
      {
        "title": "Touch grass. Get bit.",
        "key": "NVTkIjUlGz8",
        "type": "Teaser"
      },
      {
        "title": "She IS that powerful.",
        "key": "WkX1T3ceihM",
        "type": "Teaser"
      },
      {
        "title": "Grab onto something.",
        "key": "pwXrrrGIeUk",
        "type": "Teaser"
      },
      {
        "title": "Humans are her favorite snack.",
        "key": "qQ8jZHojioM",
        "type": "Teaser"
      },
      {
        "title": "Ssssay her name. Say her name.",
        "key": "Vet5fESvTO8",
        "type": "Teaser"
      },
      {
        "title": "Did you hear that?",
        "key": "rrmmrcrt1MQ",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.723981+00:00"
  },
  {
    "id": "movie-1248832",
    "tmdb_id": 1248832,
    "kind": "movie",
    "title": "Digger",
    "release_date": "2026-09-28",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 129,
    "genres": [
      "Comedy",
      "Drama"
    ],
    "moods": [
      "Happy",
      "Relaxed",
      "Alone"
    ],
    "director": "Alejandro G. Iñárritu",
    "cast": [
      "Tom Cruise",
      "Riz Ahmed",
      "John Goodman",
      "Sandra Hüller",
      "Michael Stuhlbarg",
      "Jesse Plemons",
      "Robert John Burke",
      "Emma D''Arcy",
      "Burn Gorman",
      "Sophie Wilde",
      "Pip Torrens",
      "Mercedes Hernández"
    ],
    "poster": "/1ATXKrIPJyKNwnJ6lcG088Sa6zi.jpg",
    "backdrop": "/b7t3r39Oll5qPxBKzLZ8eHMBD7l.jpg",
    "overview": "The most powerful man in the world embarks on a frantic mission to prove he is humanity''s savior before the disaster he''s unleashed destroys everything.",
    "source_url": "https://www.themoviedb.org/movie/1248832",
    "providers": {},
    "videos": [
      {
        "title": "Just jokin’.",
        "key": "uv97lf4WeAA",
        "type": "Teaser"
      },
      {
        "title": "Find out for yourself.",
        "key": "yDddzCN-NRU",
        "type": "Teaser"
      },
      {
        "title": "You be the judge.",
        "key": "3KjN109cmPU",
        "type": "Teaser"
      },
      {
        "title": "“Tom Cruise takes a wild swing worth seeing.”– ⁨USA TODAY",
        "key": "AbxxqcmU2T4",
        "type": "Teaser"
      },
      {
        "title": "Alejandro G. Iñárritu & the Cast of DIGGER Reveal the Unusual Way the Film Was Made",
        "key": "9wnUQTFTNYw",
        "type": "Featurette"
      },
      {
        "title": "\"Same movie. Different truths\"",
        "key": "GCqubCGTIw0",
        "type": "Teaser"
      },
      {
        "title": "“Completely unhinged in the best way.”",
        "key": "mYO_TD2y_mk",
        "type": "Teaser"
      },
      {
        "title": "You decide which.",
        "key": "K12_TwuWlbQ",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.765084+00:00"
  },
  {
    "id": "movie-1261763",
    "tmdb_id": 1261763,
    "kind": "movie",
    "title": "Don''t Trouble the Trouble",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Telugu",
    "original_language": "Telugu",
    "edition_type": "original",
    "audio_languages": [
      "Telugu"
    ],
    "spoken_languages": [
      "Telugu"
    ],
    "runtime": 156,
    "genres": [
      "Fantasy",
      "Drama",
      "Action"
    ],
    "moods": [
      "Alone",
      "High energy"
    ],
    "director": "Shashank Yeleti",
    "cast": [
      "Fahadh Faasil",
      "Ssara Palekar",
      "Saurabh Sachdeva",
      "Venkatesh Kakumanu"
    ],
    "poster": "/A0uqqpeLhGfOsW6muky7xvLd8Qf.jpg",
    "backdrop": "/iWVgNbAB4fCqzOPJXNLOZP4zfbK.jpg",
    "overview": "Suri, a magician, accidentally makes a young girl vanish with a spell. The girl, revealed to be a genie who grants wishes, explores the city and unleashes her powers when angered.",
    "source_url": "https://www.themoviedb.org/movie/1261763",
    "providers": {},
    "videos": [
      {
        "title": "Dont Trouble The Trouble - Telugu Trailer | Fahadh Fassil, Ssara | Bhairava | SS Rajamouli | Oct 2nd",
        "key": "CyuQsFP1Jww",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.924389+00:00"
  },
  {
    "id": "movie-1263337",
    "tmdb_id": 1263337,
    "kind": "movie",
    "title": "Heart of the Beast",
    "release_date": "2026-09-19",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 101,
    "genres": [
      "Adventure",
      "Thriller"
    ],
    "moods": [
      "High energy"
    ],
    "director": "David Ayer",
    "cast": [
      "Brad Pitt",
      "J.K. Simmons",
      "Anna Lambe",
      "Justin Melnick",
      "Shaun DeZern"
    ],
    "poster": "/mYqiF90igComG2L2qm8SwFbaMwn.jpg",
    "backdrop": "/bicMU6xVD5deVyKP2azpyx7xkmH.jpg",
    "overview": "After a harrowing plane crash, Special Forces officer James Belmont and his combat dog, Odin, find themselves stranded deep in the Alaskan wilderness. Together, they are forced into a brutal fight for survival against the elements.",
    "source_url": "https://www.themoviedb.org/movie/1263337",
    "providers": {},
    "videos": [
      {
        "title": "A story that stays with you long after.",
        "key": "-tkRJOKIAqE",
        "type": "Featurette"
      },
      {
        "title": "You heard it here first!",
        "key": "Tz871KKalBU",
        "type": "Featurette"
      },
      {
        "title": "James and Odin",
        "key": "t9m5YC5NCAc",
        "type": "Featurette"
      },
      {
        "title": "After seeing HOTB",
        "key": "n7ssTC9tDyY",
        "type": "Featurette"
      },
      {
        "title": "Nature will push you to your limits, then further.",
        "key": "sv5E4MMdpks",
        "type": "Featurette"
      },
      {
        "title": "Unforgetable Friendship",
        "key": "jL4-HngP9EM",
        "type": "Teaser"
      },
      {
        "title": "Heart Pounding",
        "key": "xF-pbdO6kMQ",
        "type": "Teaser"
      },
      {
        "title": "Heart of the Beast is Ollie Ollerton approved",
        "key": "6i_Nz6YR-bA",
        "type": "Featurette"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.933421+00:00"
  },
  {
    "id": "movie-1269325",
    "tmdb_id": 1269325,
    "kind": "movie",
    "title": "Drishyam: The Conclusion",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Hindi",
    "original_language": "Hindi",
    "edition_type": "original",
    "audio_languages": [
      "Hindi"
    ],
    "spoken_languages": [
      "Hindi"
    ],
    "runtime": 150,
    "genres": [
      "Thriller",
      "Drama",
      "Mystery",
      "Crime"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Abhishek Pathak",
    "cast": [
      "Ajay Devgn",
      "Tabu",
      "Shriya Saran",
      "Rajat Kapoor",
      "Jaideep Ahlawat",
      "Prakash Raj",
      "Ishita Dutta",
      "Mrunal Jadhav",
      "Kamlesh Sawant",
      "Saurabh Shukla",
      "Samvedna Suwalka",
      "Nishant Singh"
    ],
    "poster": "/67FsF2kpgEZ1T5Qos4adgqm9dLf.jpg",
    "backdrop": "/nq73eRdEooripf3k0XHLtX14zyC.jpg",
    "overview": "Years after outsmarting the police, Vijay Salgaonkar''s past resurfaces when a new evidence threatens to expose his secret. As the investigation reopens, he must outwit the system once again to save his family.",
    "source_url": "https://www.themoviedb.org/movie/1269325",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1269325/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 119,
            "provider_name": "Amazon Prime Video",
            "display_priority": 1
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 70
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1269325/watch?locale=US",
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 9,
            "provider_name": "Amazon Prime Video",
            "display_priority": 4
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 201
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Drishyam: The Conclusion - Official Trailer | Ajay Devgn, Tabu, Jaideep | Abhishek Pathak | 2 Oct",
        "key": "MFQFxsDWbA8",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.985944+00:00"
  },
  {
    "id": "movie-1283515",
    "tmdb_id": 1283515,
    "kind": "movie",
    "title": "Verity",
    "release_date": "2026-09-30",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 114,
    "genres": [
      "Mystery",
      "Thriller"
    ],
    "moods": [],
    "director": "Michael Showalter",
    "cast": [
      "Dakota Johnson",
      "Anne Hathaway",
      "Josh Hartnett",
      "Brady Wagner",
      "Ismael Cruz Cordova",
      "Irina Dvorovenko",
      "Sienna Kulovitz",
      "K.K. Moggie",
      "Tom Galantich",
      "Lou Martini Jr.",
      "Michael Abbott Jr.",
      "Clark Carmichael"
    ],
    "poster": "/dGSsPovyUW5XVekXcy7F2GyhTEh.jpg",
    "backdrop": "/9qxyrJfjk577ym5WD6HCDmunoyO.jpg",
    "overview": "Lowen Ashleigh is hired by Jeremy Crawford to ghostwrite novels for his bestselling author wife Verity, who is unable to finish following an accident. Lowen gradually uncovers Verity''s disturbing truths while residing at the Crawfords'' home to work.",
    "source_url": "https://www.themoviedb.org/movie/1283515",
    "providers": {},
    "videos": [
      {
        "title": "Didn''t See That Coming",
        "key": "CXOUOqBTzPE",
        "type": "Featurette"
      },
      {
        "title": "Nothing to see here...",
        "key": "YC1cX0EOFXc",
        "type": "Featurette"
      },
      {
        "title": "Preview Screening Event",
        "key": "UBl-49RiU_U",
        "type": "Featurette"
      },
      {
        "title": "In Cinemas 1 October",
        "key": "5RJIucBAqJE",
        "type": "Teaser"
      },
      {
        "title": "Faces to Names",
        "key": "MbG3DmCrQbg",
        "type": "Behind the Scenes"
      },
      {
        "title": "Get Tickets Now",
        "key": "mXvRKY3bKoo",
        "type": "Teaser"
      },
      {
        "title": "Official Featurette: “Inside Verity’s Closet”",
        "key": "8npYK_zTYlw",
        "type": "Behind the Scenes"
      },
      {
        "title": "Hey, it’s Verity",
        "key": "gbZMt6vLEy4",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:41.995113+00:00"
  },
  {
    "id": "movie-1290035",
    "tmdb_id": 1290035,
    "kind": "movie",
    "title": "Avaraachan & Sons",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Malayalam",
    "original_language": "Malayalam",
    "edition_type": "original",
    "audio_languages": [
      "Malayalam"
    ],
    "spoken_languages": [
      "Malayalam"
    ],
    "runtime": 150,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Thamby",
    "cast": [
      "Biju Menon",
      "Sreenath Bhasi",
      "Vinay Forrt",
      "Grace Antony",
      "Ganapathi S. Poduval",
      "Johny Antony",
      "Akhila Bhargavan",
      "Pauly Valsan",
      "Parvathy Babu",
      "Sreejith Babu",
      "Vineeth Thattil David",
      "Kottayam Nazeer"
    ],
    "poster": "/iN1pP3uGjjwsWTzDbbLCaasnXm.jpg",
    "backdrop": "/cn5RbvKzrYskQhDkofDaJYjcv1D.jpg",
    "overview": "Follows Avarachan, his children and the various family and social relationships that shape their lives.",
    "source_url": "https://www.themoviedb.org/movie/1290035",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:41.968183+00:00"
  },
  {
    "id": "movie-1290792",
    "tmdb_id": 1290792,
    "kind": "movie",
    "title": "One Spoon of Chocolate",
    "release_date": "2026-05-01",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 114,
    "genres": [
      "Action",
      "Drama",
      "Thriller"
    ],
    "moods": [
      "High energy",
      "Alone"
    ],
    "director": "RZA",
    "cast": [
      "Shameik Moore",
      "Blair Underwood",
      "RJ Cyler",
      "Paris Jackson",
      "Emyri Crutchfield",
      "Michael Harney",
      "Harry Goodwins",
      "Johnell Young",
      "Rockmond Dunbar",
      "Déjá Dee",
      "Jason Isbell",
      "Isaiah Hill"
    ],
    "poster": "/ybO8oLgpXRhaPmHI6C2FUpxSRrK.jpg",
    "backdrop": "/5CdoqLaj2VjMkfXMwUtUwziQJDX.jpg",
    "overview": "After serving his country in the Army, Unique is falsely accused of assault and sent to prison. Once released, Unique sets up shop in Ohio to restart his life, linking up with his only surviving relative, Ramsey. There’s something insidious happening in this town, though, as its racist sheriff and his crew of similarly bigoted acolytes all have a knack for violence and share a gruesome secret pertaining to a recent string of missing young Black men. When they set their sights on Unique and turn his life upside down, the former soldier has no choice but to bring the ruckus down on the sheriff and his goons.",
    "source_url": "https://www.themoviedb.org/movie/1290792",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1290792-one-spoon-of-chocolate/watch?locale=US",
        "free": [
          {
            "logo_path": "/cltb8XKan9ierp23ItPmCOcVLRa.png",
            "provider_id": 191,
            "provider_name": "Kanopy",
            "display_priority": 35
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "One Spoon of Chocolate | Trailer | RZA, Shameik Moore",
        "key": "eYkhefDTiXk",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.173830+00:00"
  },
  {
    "id": "movie-1301421",
    "tmdb_id": 1301421,
    "kind": "movie",
    "title": "The Sheep Detectives",
    "release_date": "2026-04-30",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 109,
    "genres": [
      "Comedy",
      "Family",
      "Mystery"
    ],
    "moods": [
      "Happy",
      "Relaxed"
    ],
    "director": "Kyle Balda",
    "cast": [
      "Hugh Jackman",
      "Nicholas Braun",
      "Nicholas Galitzine",
      "Molly Gordon",
      "Julia Louis-Dreyfus",
      "Bryan Cranston",
      "Chris O''Dowd",
      "Regina Hall",
      "Patrick Stewart",
      "Bella Ramsey",
      "Rhys Darby",
      "Brett Goldstein"
    ],
    "poster": "/iKy5460GdsoknM8ppmGlJbKxAKa.jpg",
    "backdrop": "/a8uQvrplTkhGJQog6GZ6CqF8An6.jpg",
    "overview": "George Hardy is a shepherd who reads detective novels to his beloved sheep every night, assuming they can''t possibly understand. But when a mysterious incident disrupts life on the farm, the sheep realize they must become the detectives. As they follow the clues and investigate human suspects, they prove that even sheep can be brilliant crime-solvers.",
    "source_url": "https://www.themoviedb.org/movie/1301421",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1301421-the-sheep-detectives/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 119,
            "provider_name": "Amazon Prime Video",
            "display_priority": 1
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 70
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1301421-the-sheep-detectives/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 9,
            "provider_name": "Amazon Prime Video",
            "display_priority": 4
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 201
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Lily & the Other Sheep Begin Their Muder Investigation - Clip",
        "key": "2r4E--GaRZE",
        "type": "Clip"
      },
      {
        "title": "Police Officer Arrests Molly Gordon - Clip",
        "key": "faqd2IYBaWY",
        "type": "Clip"
      },
      {
        "title": "Hugh Jackman Introduces His Flock - Clip",
        "key": "WIXBoRR8_Ns",
        "type": "Clip"
      },
      {
        "title": "Winter Lamb Mystery Experience",
        "key": "sU-YIZrt348",
        "type": "Featurette"
      },
      {
        "title": "Kaleb Cooper & Hugh Jackman Talk Sheep",
        "key": "OGhRsarU4X4",
        "type": "Featurette"
      },
      {
        "title": "“Winter Lamb” Official Clip",
        "key": "EjXOTzqjGPY",
        "type": "Clip"
      },
      {
        "title": "In Cinemas Now",
        "key": "kIGsC3Vk-ZA",
        "type": "Teaser"
      },
      {
        "title": "There They Are",
        "key": "E0RYuyLNVQA",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.314402+00:00"
  },
  {
    "id": "movie-1307118",
    "tmdb_id": 1307118,
    "kind": "movie",
    "title": "Soulm8te",
    "release_date": "2026-07-31",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 99,
    "genres": [
      "Horror",
      "Science Fiction",
      "Thriller"
    ],
    "moods": [],
    "director": "Kate Dolan",
    "cast": [
      "David Rysdahl",
      "Lily Sullivan",
      "Claudia Doumit",
      "Arty Froushan",
      "Elijah Isaiah Cook",
      "Mara Huf",
      "Sydney Blackburn",
      "Isabelle Bonfrer",
      "Emma Ramos",
      "Oliver Cooper",
      "Nicholas Lane",
      "Hannah Mamalis"
    ],
    "poster": "/bNErActDctl6cdUGw9pnjSCmyhQ.jpg",
    "backdrop": "/7t6f6VxA2ZXbbZSVctgt7bZG2DI.jpg",
    "overview": "After a ruthless tech giant acquires a small robotics company, a grieving engineer is tasked with testing their new AI companion. But when he attempts to reprogram her to be a truly sentient soulmate, she develops needs of her own—unleashing a relentless spree of precision-engineered mayhem.",
    "source_url": "https://www.themoviedb.org/movie/1307118",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1307118-soulm8te/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Watch at Home",
        "key": "texuWgrqOxM",
        "type": "Teaser"
      },
      {
        "title": "Watch at Home",
        "key": "xql2A213trU",
        "type": "Teaser"
      },
      {
        "title": "Watch at Home",
        "key": "7Dc-YTooFrk",
        "type": "Teaser"
      },
      {
        "title": "Watch at Home",
        "key": "-u3nYn6Mk4o",
        "type": "Teaser"
      },
      {
        "title": "Watch at Home",
        "key": "TOS4Jnzxn30",
        "type": "Teaser"
      },
      {
        "title": "Watch At Home on 8/1",
        "key": "DF9I1wLlXbk",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.177539+00:00"
  },
  {
    "id": "movie-1313826",
    "tmdb_id": 1313826,
    "kind": "movie",
    "title": "Nickels",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": null,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Spencer King",
    "cast": [
      "Rob Riggle",
      "Aaron Holliday",
      "Elizabeth Tulloch",
      "Rebecca Gayheart",
      "Vinessa Shaw",
      "Odessa A''zion",
      "Tom Arnold"
    ],
    "poster": "/5Z2e8UCzVVsHjuqDIZvOdQhySht.jpg",
    "backdrop": "/p5Xy2kaWnSl969JJTdvrm7pNgy.jpg",
    "overview": "A successful entrepreneur and family man is involved in a bike accident involving his neighbor''s son, triggering memories of his older brother''s tragic death 30 years earlier.",
    "source_url": "https://www.themoviedb.org/movie/1313826",
    "providers": {},
    "videos": [
      {
        "title": "Official Trailer",
        "key": "HtGkvXA-qPc",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.174989+00:00"
  },
  {
    "id": "movie-1316092",
    "tmdb_id": 1316092,
    "kind": "movie",
    "title": "“Wuthering Heights”",
    "release_date": "2026-02-11",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 136,
    "genres": [
      "Romance",
      "Drama",
      "History"
    ],
    "moods": [
      "Romantic",
      "Alone"
    ],
    "director": "Emerald Fennell",
    "cast": [
      "Margot Robbie",
      "Jacob Elordi",
      "Hong Chau",
      "Shazad Latif",
      "Alison Oliver",
      "Martin Clunes",
      "Ewan Mitchell",
      "Amy Morgan",
      "Jessica Knappett",
      "Charlotte Mellington",
      "Owen Cooper",
      "Vy Nguyen"
    ],
    "poster": "/3YBce6dTh1D5oCMITXk2S5QhPt.jpg",
    "backdrop": "/nHKscpZcAPkh97OsJJjyE5yaVE0.jpg",
    "overview": "Tragedy strikes when Heathcliff falls in love with Catherine Earnshaw, a woman from a wealthy family in 18th-century England.",
    "source_url": "https://www.themoviedb.org/movie/1316092",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1316092-wuthering-heights/watch?locale=IN",
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          }
        ],
        "flatrate": [
          {
            "logo_path": "/ledoS6EgdjTNq8F1e6wubUQer18.png",
            "provider_id": 2336,
            "provider_name": "JioHotstar",
            "display_priority": 3
          }
        ],
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1316092-wuthering-heights/watch?locale=US",
        "flatrate": [
          {
            "logo_path": "/64fLWeSyZ1KQZhIdvTdy4QHeWty.png",
            "provider_id": 1825,
            "provider_name": "HBO Max Amazon Channel",
            "display_priority": 11
          },
          {
            "logo_path": "/skypuy7SXuugIQeYg0IglmzoKaS.png",
            "provider_id": 1899,
            "provider_name": "HBO Max",
            "display_priority": 151
          }
        ],
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Watch \"Wuthering Heights\" again and again!",
        "key": "hQGAuZvGgX4",
        "type": "Teaser"
      },
      {
        "title": "Steamy Corset Grab Scene - Movie Clip",
        "key": "IQ80D1R4ORk",
        "type": "Clip"
      },
      {
        "title": "American Sign Language Trailer",
        "key": "HWFdeoeBNV0",
        "type": "Trailer"
      },
      {
        "title": "Young Heathcliff & Cathy Caught in the Rain - Movie Clip",
        "key": "0R1l9tZj-mM",
        "type": "Clip"
      },
      {
        "title": "We''re never getting over \"WUTHERING HEIGHTS\"",
        "key": "H8fZvbZFqj8",
        "type": "Teaser"
      },
      {
        "title": "Your dose of steamy drama awaits",
        "key": "-QI7KJ4vimw",
        "type": "Teaser"
      },
      {
        "title": "Dramatic Heathcliff Return - Movie Clip",
        "key": "AMmYQX0ZIJA",
        "type": "Clip"
      },
      {
        "title": "A look behind the scenes of \"WUTHERING HEIGHTS\"",
        "key": "xsvRMI7UuqU",
        "type": "Behind the Scenes"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.502413+00:00"
  },
  {
    "id": "movie-1317872",
    "tmdb_id": 1317872,
    "kind": "movie",
    "title": "Sardar 2",
    "release_date": "2026-09-10",
    "year": 2026,
    "language": "Tamil",
    "original_language": "Tamil",
    "edition_type": "original",
    "audio_languages": [
      "Tamil"
    ],
    "spoken_languages": [
      "Tamil"
    ],
    "runtime": 179,
    "genres": [
      "Action",
      "Thriller"
    ],
    "moods": [
      "High energy"
    ],
    "director": "P. S. Mithran",
    "cast": [
      "Karthi",
      "S. J. Suryah",
      "Malavika Mohanan",
      "Ashika Ranganath",
      "Rajisha Vijayan",
      "Nassar",
      "Achyuth Kumar",
      "Ashish Vidhyarthi",
      "Munishkanth",
      "Rithvik",
      "Luthfudeen",
      "Lal Jr."
    ],
    "poster": "/qGo0XltwTLbCvPO7VvtirXlbKny.jpg",
    "backdrop": "/i39M5xz57fEkPLtuiAXqWwMNMyN.jpg",
    "overview": "When the mysterious Black Dagger threatens national security, Inspector Vijay embarks on his most dangerous mission yet. As the battle unfolds, the extraordinary origin of legendary spy Sardar is finally revealed, uncovering the sacrifices that forged a legend and the secrets that could shape the future.",
    "source_url": "https://www.themoviedb.org/movie/1317872",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1317872-2/watch?locale=US",
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 9,
            "provider_name": "Amazon Prime Video",
            "display_priority": 4
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 201
          }
        ]
      }
    },
    "videos": [],
    "imported_at": "2026-10-02T07:14:42.430391+00:00"
  },
  {
    "id": "movie-1320039",
    "tmdb_id": 1320039,
    "kind": "movie",
    "title": "Stranglehold",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": null,
    "genres": [
      "Comedy",
      "Thriller",
      "Crime"
    ],
    "moods": [
      "Happy",
      "Relaxed"
    ],
    "director": "Clark Duke",
    "cast": [
      "Ashley Benson",
      "Jake Lacy",
      "Justin Long",
      "Chandler Duke",
      "Ron Perlman",
      "Elle King",
      "David Arquette",
      "Brian Posehn",
      "Kayla Becker",
      "Sandra Kate Burck",
      "Chris Candy",
      "Martin Fisher"
    ],
    "poster": "/6lfQmFA7IpVeQHcVQAKXHvxVA28.jpg",
    "backdrop": "/wboMxtzj5I7Af8PkgdKfLIMjQfh.jpg",
    "overview": "Bailey is an exotic dancer with big dreams. She and her Army vet husband Tim are fed up with their lives of barely getting by in small-town Arkansas, so they decide to rob the strip club that employs her.",
    "source_url": "https://www.themoviedb.org/movie/1320039",
    "providers": {},
    "videos": [
      {
        "title": "Official Redband Trailer",
        "key": "5YPh1loDZNc",
        "type": "Trailer"
      },
      {
        "title": "Stranglehold | Official Trailer",
        "key": "oPJSYlg8Ibc",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.440298+00:00"
  },
  {
    "id": "movie-1327688",
    "tmdb_id": 1327688,
    "kind": "movie",
    "title": "One Mile: Chapter One",
    "release_date": "2026-02-20",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 90,
    "genres": [
      "Action",
      "Crime"
    ],
    "moods": [
      "High energy"
    ],
    "director": "Adam Davidson",
    "cast": [
      "Ryan Phillippe",
      "Amélie Hoeferle",
      "Sara Canning",
      "Sage Linder",
      "Beverley Elliott",
      "Phil Burke",
      "Gabrielle Jacinto",
      "C. Thomas Howell",
      "Richard Harmon",
      "Michael Eklund",
      "Aodhan Guy",
      "Jimmy Clarke"
    ],
    "poster": "/1GZaoYe0mQy211DgDSAxAXr30ul.jpg",
    "backdrop": "/xBORKTaQJTq3l7EdnTTnrZnYzYa.jpg",
    "overview": "After being released from special forces, a father tries to reconnect with his daughter by taking her on a tour of college, but they soon find themselves fighting for more than their lost relationship when a murderous cult pursues them.",
    "source_url": "https://www.themoviedb.org/movie/1327688",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1327688-one-mile-chapter-one/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1327688-one-mile-chapter-one/watch?locale=US",
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "rent": [
          {
            "logo_path": "/aJXLTvX11u4fBLMPRVJZVKkLYHP.png",
            "provider_id": 2285,
            "provider_name": "JustWatch TV",
            "display_priority": 7
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/hkw2s2Su8EyifB9EbbQP64Fj1xA.png",
            "provider_id": 331,
            "provider_name": "FlixFling",
            "display_priority": 94
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Extended Clip",
        "key": "jaDk97ZYc14",
        "type": "Clip"
      },
      {
        "title": "Official Trailer",
        "key": "868HlmpAhtQ",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.546082+00:00"
  },
  {
    "id": "movie-1327690",
    "tmdb_id": 1327690,
    "kind": "movie",
    "title": "One Mile: Chapter Two",
    "release_date": "2026-02-27",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 84,
    "genres": [
      "Action",
      "Crime"
    ],
    "moods": [
      "High energy"
    ],
    "director": "Adam Davidson",
    "cast": [
      "Ryan Phillippe",
      "Amélie Hoeferle",
      "Sara Canning",
      "Sage Linder",
      "Beverley Elliott",
      "Phil Burke",
      "Gabrielle Jacinto",
      "C. Thomas Howell",
      "Keana Velsen",
      "Garfield Wilson",
      "Simon Chin",
      "Jude Wilson"
    ],
    "poster": "/3sjc9qXXmQoUWKQ3qIjS1nZaUJy.jpg",
    "backdrop": "/jxQIjkJBTyZSxN3yyilpR0ns6HA.jpg",
    "overview": "Former special forces operative Danny is forced back onto a remote island when a violent, secretive community takes revenge by abducting his daughter Alex, launching a relentless hunt against enemies prepared for his every move.",
    "source_url": "https://www.themoviedb.org/movie/1327690",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1327690-one-mile-chapter-two/watch?locale=IN",
        "rent": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          },
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 39
          }
        ],
        "buy": [
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 5
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1327690-one-mile-chapter-two/watch?locale=US",
        "rent": [
          {
            "logo_path": "/aJXLTvX11u4fBLMPRVJZVKkLYHP.png",
            "provider_id": 2285,
            "provider_name": "JustWatch TV",
            "display_priority": 7
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          },
          {
            "logo_path": "/hkw2s2Su8EyifB9EbbQP64Fj1xA.png",
            "provider_id": 331,
            "provider_name": "FlixFling",
            "display_priority": 94
          },
          {
            "logo_path": "/blAEhvx3XX8sV0fFVFk88FFjubs.png",
            "provider_id": 538,
            "provider_name": "Plex",
            "display_priority": 124
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Official Trailer",
        "key": "868HlmpAhtQ",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.318452+00:00"
  },
  {
    "id": "movie-1336166",
    "tmdb_id": 1336166,
    "kind": "movie",
    "title": "Rolling Loud: The Movie",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 99,
    "genres": [
      "Comedy",
      "Music"
    ],
    "moods": [
      "Happy",
      "Relaxed"
    ],
    "director": "Jeremy Garelick",
    "cast": [
      "Owen Wilson",
      "Matt Rife",
      "Christine Ko",
      "Christian Convery",
      "Jolene",
      "Henry Winkler",
      "Travis Scott",
      "Sexyy Red",
      "Playboi Carti",
      "Ski Mask the Slump God",
      "Ty Dolla $ign",
      "Olivia Luccardi"
    ],
    "poster": "/kx4ippA15v1Qc1xZjsjrb2r8NQZ.jpg",
    "backdrop": "/eQC3h5fyEjNhSULe7yQlFaDkSub.jpg",
    "overview": "Desperate to reconnect with his 13-year-old son, Hank secretly takes him to Rolling Loud against his wife''s wishes. When Zion disappears inside the massive festival, Hank teams with two unlikely allies and plunges into an increasingly insane search—while hiding the truth from his wife and confronting the harder truth that his son is growing up.",
    "source_url": "https://www.themoviedb.org/movie/1336166",
    "providers": {},
    "videos": [
      {
        "title": "Official Trailer",
        "key": "o_pIiP1A0RY",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.620506+00:00"
  },
  {
    "id": "movie-1388805",
    "tmdb_id": 1388805,
    "kind": "movie",
    "title": "LINKIN PARK: UNSHATTER",
    "release_date": "2026-09-30",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 108,
    "genres": [
      "Music",
      "Documentary"
    ],
    "moods": [],
    "director": "Joe Hahn",
    "cast": [
      "Mike Shinoda",
      "Emily Armstrong",
      "Joe Hahn",
      "Dave Farrell",
      "Colin Brittain",
      "Alex Feder",
      "Brad Delson",
      "Mark Hoppus"
    ],
    "poster": "/kHNrz7DBVPrtyMhJxmBm2poS2l9.jpg",
    "backdrop": "/uL1HCc4wmcFcSr1zS3kXX3CNUeE.jpg",
    "overview": "After a seven-year hiatus following the devastating loss of their beloved bandmate Chester Bennington, LINKIN PARK''S remaining members struggled to find their way forward. Their shared history and enduring friendship, combined with the fresh perspective of two new band members Emily Armstrong and Colin Brittain spark a renewed creative energy that leads them on a transformative journey of artistic reinvention. Following the band from intimate 2022 studio sessions through their explosive FROM ZERO album release and concert in São Paulo, this documentary weaves together rare vault footage, electrifying performances from sold-out shows, and candid interviews with band members and fans—capturing the raw, honest story of what it means to start over.",
    "source_url": "https://www.themoviedb.org/movie/1388805",
    "providers": {},
    "videos": [
      {
        "title": "Now in Theaters",
        "key": "sx0pL-IG9ZY",
        "type": "Teaser"
      },
      {
        "title": "All of the \"What Ifs\"",
        "key": "UJLnAxofL4w",
        "type": "Clip"
      },
      {
        "title": "It answers the questions we''ve all been asking - Sneak Preview",
        "key": "1F0KOBiLPJY",
        "type": "Featurette"
      },
      {
        "title": "The More We Wrote, The More It Sounded Like Linkin Park",
        "key": "pgCBgctN_VU",
        "type": "Clip"
      },
      {
        "title": "It Was Really Just About Our Friendship",
        "key": "ZPdbTS5wBXU",
        "type": "Clip"
      },
      {
        "title": "Goosebumps, You Can''t Fake",
        "key": "1AL--tIfhi4",
        "type": "Clip"
      },
      {
        "title": "Official Trailer",
        "key": "K9Lpxc7bVTM",
        "type": "Trailer"
      },
      {
        "title": "Coming Soon to Theaters Worldwide",
        "key": "3tsnJNiIEJA",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:42.768823+00:00"
  },
  {
    "id": "movie-1395215",
    "tmdb_id": 1395215,
    "kind": "movie",
    "title": "Sigma",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Tamil",
    "original_language": "Tamil",
    "edition_type": "original",
    "audio_languages": [
      "Tamil"
    ],
    "spoken_languages": [
      "Tamil"
    ],
    "runtime": 147,
    "genres": [
      "Action",
      "Crime",
      "Drama"
    ],
    "moods": [
      "High energy",
      "Alone"
    ],
    "director": "Jason Sanjay",
    "cast": [
      "Sundeep Kishan",
      "Faria Abdullah",
      "Raju Sundaram",
      "Sampath Raj",
      "Shiv Panditt",
      "Anbu Thasan",
      "Yog Jappie",
      "Magalakshmi Sudarsanan",
      "Sheela Rajkumar",
      "Kamalesh Jegan",
      "Kiran Konda",
      "Catherine Tresa"
    ],
    "poster": "/18Lhkc3nf92bY1cacQomXIqihhN.jpg",
    "backdrop": "/usAlt5OOT54Zw6lLS2zLhKUuc2Q.jpg",
    "overview": "A daring treasure hunter throws caution to the wind, outwitting deadly traps and treacherous allies with sheer nerve and cunning.",
    "source_url": "https://www.themoviedb.org/movie/1395215",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:42.964227+00:00"
  },
  {
    "id": "movie-1401433",
    "tmdb_id": 1401433,
    "kind": "movie",
    "title": "Appofeniacs",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 91,
    "genres": [
      "Horror",
      "Thriller"
    ],
    "moods": [],
    "director": "Chris Marrs Piliero",
    "cast": [
      "Sean Gunn",
      "Jermaine Fowler",
      "Scarlett DeMeo",
      "Michael Abbott Jr.",
      "Harley Bronwyn",
      "David Pressman",
      "Sean Wing",
      "Aaron Holliday",
      "Kellan Rhude",
      "Paige Searcy",
      "Will Brandt",
      "Alfonso Caballero"
    ],
    "poster": "/6uKZM73i8HnR3wmrGWzxHtjmvYb.jpg",
    "backdrop": "/cjlTNyyd5hqB3vXHVkjwTyvN9I4.jpg",
    "overview": "When Duke goes on a frenzy of reckless deepfake creations, his callous disregard of consequences shows how, with a few clicks of an app on a phone, anyone can create a deceiving video of an unsuspecting victim and ruin their life… or end it.",
    "source_url": "https://www.themoviedb.org/movie/1401433",
    "providers": {},
    "videos": [
      {
        "title": "APPOFENIACS | Official Red Band Trailer | October 2",
        "key": "J1Fypndcou8",
        "type": "Trailer"
      },
      {
        "title": "Teaser Trailer",
        "key": "oQK7E26dLL4",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.134252+00:00"
  },
  {
    "id": "movie-1402292",
    "tmdb_id": 1402292,
    "kind": "movie",
    "title": "Penumbra 4",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": null,
    "genres": [
      "Horror",
      "Science Fiction"
    ],
    "moods": [],
    "director": "Bryce Spencer",
    "cast": [
      "Bryce Spencer",
      "Deward Grow",
      "Ellery Kingston",
      "Dylan Barlow",
      "Carson Anderson"
    ],
    "poster": null,
    "backdrop": null,
    "overview": "",
    "source_url": "https://www.themoviedb.org/movie/1402292",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:43.135171+00:00"
  },
  {
    "id": "movie-1403519",
    "tmdb_id": 1403519,
    "kind": "movie",
    "title": "The Scout",
    "release_date": "2026-09-25",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 89,
    "genres": [
      "Drama",
      "Comedy"
    ],
    "moods": [
      "Alone",
      "Happy",
      "Relaxed"
    ],
    "director": "Paula Andrea Gonzalez-Nasser",
    "cast": [
      "Mimi Davila",
      "Rutanya Alda",
      "Max Rosen",
      "Ikechukwu Ufomadu",
      "Sarah Herrman",
      "Otmara Marrero",
      "Matt Barats",
      "Lisa Haas",
      "Alex Goldberg",
      "Peter Mills Weiss",
      "Jesse Ruuttila",
      "Jackson Devereux"
    ],
    "poster": "/6cKjHu5Jog6wb65leue376lgSqY.jpg",
    "backdrop": "/7y4D0bMFx8x9QmdrT8yvNfgQADN.jpg",
    "overview": "Sofia works as a location scout for a TV pilot filming in New York City. It’s her job to find the homes, businesses, and exteriors where the show will be filmed. Driving around the city''s different neighborhoods, she enters the private spaces of strangers to photograph their cozy apartments and eclectic shops, stepping into the fabric of their lives while trying to satisfy the demands of her erratic employers. Over a day filled with these encounters, Sofia witnesses moments of curiosity, vulnerability, and quiet tension until her work takes a sudden, personal turn.",
    "source_url": "https://www.themoviedb.org/movie/1403519",
    "providers": {},
    "videos": [
      {
        "title": "Official Trailer",
        "key": "4YamxsIqeRI",
        "type": "Trailer"
      },
      {
        "title": "Clip",
        "key": "W-gwE_uORMI",
        "type": "Clip"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.198996+00:00"
  },
  {
    "id": "movie-1403676",
    "tmdb_id": 1403676,
    "kind": "movie",
    "title": "April X",
    "release_date": "2026-08-27",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 92,
    "genres": [
      "Action",
      "Thriller",
      "Science Fiction",
      "Drama"
    ],
    "moods": [
      "High energy",
      "Alone"
    ],
    "director": "Michel K. Parandi",
    "cast": [
      "Connor Storrie",
      "Lilly Krug",
      "Tudor Chirilă",
      "Șerban Pavlu",
      "Tourialay Akbari",
      "Marius Chivu",
      "Iulian Postelnicu",
      "Lavinia Postolache",
      "Berite Labelle",
      "Andreea Vasile",
      "Lottie Moss",
      "Daniela Nane"
    ],
    "poster": "/Aqth7r2pr79YPYj6WPGDs23F4Wb.jpg",
    "backdrop": "/e5HtlJjrEJDoRZOkM6UDXbSokH6.jpg",
    "overview": "When his twin sister April (Lilly Krug) goes missing, Bax (Connor Storrie) searches every corner of their futuristic, post-Soviet cityscape to find her. Ultimately descending into a violent criminal underworld and madness, Bax is forced to confront the cost of identity, love, and survival.",
    "source_url": "https://www.themoviedb.org/movie/1403676",
    "providers": {},
    "videos": [
      {
        "title": "Exclusive Clip #1",
        "key": "bJSSljGHWj4",
        "type": "Clip"
      },
      {
        "title": "Official Trailer",
        "key": "1Dbuam1jvw4",
        "type": "Trailer"
      },
      {
        "title": "''APRIL X'' (2026) – Official Trailer | Action-SciFi Thriller",
        "key": "TEn-f0Wzl_E",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.364354+00:00"
  },
  {
    "id": "movie-1431738",
    "tmdb_id": 1431738,
    "kind": "movie",
    "title": "Anbil Avan",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Tamil",
    "original_language": "Tamil",
    "edition_type": "original",
    "audio_languages": [
      "Tamil"
    ],
    "spoken_languages": [
      "Tamil"
    ],
    "runtime": 158,
    "genres": [
      "Romance",
      "Thriller"
    ],
    "moods": [
      "Romantic"
    ],
    "director": "R. Kaarthikeyan",
    "cast": [
      "Ashok Selvan",
      "Preity Mukhundhan",
      "Sabumon Abdusamad",
      "Kadirbalu",
      "Mahadevan Ganesh",
      "Jawahar Sakthi",
      "Revathi"
    ],
    "poster": "/2cN2WjL4xQvbJIhxSjGmhXL41rX.jpg",
    "backdrop": "/3We0uVjyoiyL3BcydkN3ePz4Fpj.jpg",
    "overview": "A married couple attempts to start a good life together, but unexpected trouble traps them in an unsettling situation that forces them to fight back for their survival.",
    "source_url": "https://www.themoviedb.org/movie/1431738",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:43.450851+00:00"
  },
  {
    "id": "movie-1437195",
    "tmdb_id": 1437195,
    "kind": "movie",
    "title": "Livestream from Hell",
    "release_date": "2026-09-30",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 77,
    "genres": [
      "Horror",
      "Comedy"
    ],
    "moods": [
      "Happy",
      "Relaxed"
    ],
    "director": "David Janoff",
    "cast": [
      "Kevin Hart",
      "La La Anthony",
      "Druski",
      "Jackie Brougham",
      "Kai Cenat"
    ],
    "poster": "/2bKGy1SoXZEUa69HRSy51rVM5KF.jpg",
    "backdrop": "/eJ4vMJJlnxnKqdJCBDXvNmE0LVp.jpg",
    "overview": "When Kevin Hart teams up with fellow comedian, Druski, and streamer, Kai Cenat for a record-breaking livestream at his tech-savvy mansion, things go hilariously off the rails, until the pranks turn to panic, and a real murder mystery unfolds on camera, trapping the trio and their celebrity guests in a high-stakes, horror-comedy whodunnit watched by millions.",
    "source_url": "https://www.themoviedb.org/movie/1437195",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1437195-livestream-from-hell/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 119,
            "provider_name": "Amazon Prime Video",
            "display_priority": 1
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 70
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Official Teaser",
        "key": "RvkFXSwqoyE",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.560938+00:00"
  },
  {
    "id": "movie-1437396",
    "tmdb_id": 1437396,
    "kind": "movie",
    "title": "Your Mother Your Mother Your Mother",
    "release_date": "2026-09-25",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 112,
    "genres": [
      "Action",
      "Crime",
      "Drama"
    ],
    "moods": [
      "High energy",
      "Alone"
    ],
    "director": "Bassam Tariq",
    "cast": [
      "Mahershala Ali",
      "John Cho",
      "Giancarlo Esposito",
      "Abubakr Ali",
      "Laith Nakli",
      "Adia",
      "Jahleel Kamara",
      "Tiffany Boone",
      "Tramell Tillman",
      "John Henry Ward",
      "Alyssa Kim",
      "Ashley P. Jones"
    ],
    "poster": "/4KaPZSKnInnArErTTgy9Oy14leR.jpg",
    "backdrop": "/jiFLiatBtBALlAzV5R72gzspBad.jpg",
    "overview": "Latif, a devoutly religious hitman, struggles to balance work, faith and fatherhood. When his wife dies, he embarks on a desperate journey across Houston to protect his children, confronting the forces closing in around him – and the beliefs threatening to unravel within.",
    "source_url": "https://www.themoviedb.org/movie/1437396",
    "providers": {},
    "videos": [
      {
        "title": "Official Clip: “You Know What I Need You to Do”",
        "key": "GLqobPkk_ds",
        "type": "Clip"
      },
      {
        "title": "Peace In Violence Featurette",
        "key": "Y38b2_-lIow",
        "type": "Behind the Scenes"
      },
      {
        "title": "Official Clip",
        "key": "mQ6STloEhq8",
        "type": "Clip"
      },
      {
        "title": "Official Trailer",
        "key": "uEcoV-ngH38",
        "type": "Trailer"
      },
      {
        "title": "Official Teaser Trailer",
        "key": "hCXfh1oB3oc",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.618617+00:00"
  },
  {
    "id": "movie-1453227",
    "tmdb_id": 1453227,
    "kind": "movie",
    "title": "Bird in Hand",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 87,
    "genres": [
      "Drama",
      "Comedy"
    ],
    "moods": [
      "Alone",
      "Happy",
      "Relaxed"
    ],
    "director": "Melody C. Roscher",
    "cast": [
      "Alisha Wainwright",
      "Christine Lahti",
      "Annabelle Dexter-Jones",
      "K. Todd Freeman",
      "James Le Gros",
      "Jeffrey Nordling",
      "Esco Jouléy"
    ],
    "poster": "/zzzFU3dyXAwVVMI5BFwGOYP9DfO.jpg",
    "backdrop": "/jcQqBxuWHEj3QLfQ6sWBBArI22l.jpg",
    "overview": "Bird returns home to visit her mom in search of the perfect wedding venue after a surprise engagement to her longtime boyfriend, but much to everyone''s surprise, she is actually on the hunt for something else.",
    "source_url": "https://www.themoviedb.org/movie/1453227",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:43.658398+00:00"
  },
  {
    "id": "movie-1456196",
    "tmdb_id": 1456196,
    "kind": "movie",
    "title": "Thella Kaagitham",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "Telugu",
    "original_language": "Telugu",
    "edition_type": "original",
    "audio_languages": [
      "Telugu"
    ],
    "spoken_languages": [
      "Telugu"
    ],
    "runtime": 163,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Ramesh Bandreddy",
    "cast": [
      "Harsh Roshan",
      "Nakshatra",
      "Deepak Malli",
      "Sravya Dimple",
      "Ajay"
    ],
    "poster": "/qDt0ZouigmSNZUFBfymK6hsO8Zi.jpg",
    "backdrop": "/om9NZwnnAfFRHDglfMHG7qiojdd.jpg",
    "overview": "Two teenagers discover first love amid the innocence, mischief, and uncertainties of adolescence. As they fall deeper for each other, the choices they make begin to carry consequences neither is prepared for.",
    "source_url": "https://www.themoviedb.org/movie/1456196",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:43.641894+00:00"
  },
  {
    "id": "movie-1458857",
    "tmdb_id": 1458857,
    "kind": "movie",
    "title": "Doing Life",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 112,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Tyler Perry",
    "cast": [
      "Naomi Baker",
      "Jay Reeves",
      "Tamberla Perry",
      "Karen Obilom",
      "Jasmine Sargent",
      "Danielle Moné Truitt"
    ],
    "poster": "/5nZVjsCk5tWyyhLGt5U2TxsR85w.jpg",
    "backdrop": "/nDScZ6YR2nfNCeK5bmJ1ujb355b.jpg",
    "overview": "A single mother and an incarcerated man forge an unlikely bond through heartfelt letters, unlocking a door to redemption, hope and love against all odds.",
    "source_url": "https://www.themoviedb.org/movie/1458857",
    "providers": {},
    "videos": [
      {
        "title": "Official Trailer",
        "key": "zrOtmDQawas",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.818628+00:00"
  },
  {
    "id": "movie-1482938",
    "tmdb_id": 1482938,
    "kind": "movie",
    "title": "Union County",
    "release_date": "2026-08-14",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 97,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Adam Meeks",
    "cast": [
      "Will Poulter",
      "Noah Centineo",
      "Elise Kibler",
      "Emily Meade",
      "Danny Wolohan",
      "Kevin P. Braig",
      "Annette Deao",
      "Sylvie Mix",
      "A.J. Hunt",
      "Gemma Nelms",
      "Nicole Stubbs",
      "Brandon Terrell"
    ],
    "poster": "/73Dt773ChYDF5ZgTPDyH6E7qZhs.jpg",
    "backdrop": "/96S1Sm5tsHsFJXpTKkH0czQoEVJ.jpg",
    "overview": "Assigned to a county-mandated drug court program, Cody Parsons embarks on the tenuous journey toward recovery amid the opioid epidemic in rural Ohio.",
    "source_url": "https://www.themoviedb.org/movie/1482938",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1482938-union-county/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          }
        ],
        "buy": [
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Noah Centineo on Portraying Addiction Right | Union County Q&A",
        "key": "4SNm_gFLMl4",
        "type": "Featurette"
      },
      {
        "title": "Official Trailer",
        "key": "uA6Fnr2VXkw",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.934609+00:00"
  },
  {
    "id": "movie-1484085",
    "tmdb_id": 1484085,
    "kind": "movie",
    "title": "Atonement",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Arabic"
    ],
    "runtime": 118,
    "genres": [
      "War",
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Reed Van Dyk",
    "cast": [
      "Boyd Holbrook",
      "Hiam Abbass",
      "Kenneth Branagh",
      "Gheed",
      "Majd Eid",
      "Tahseen Dahis",
      "Yara Bakri",
      "Gratiela Brancusi",
      "Ali Elian",
      "Khris Davis",
      "Nareman Abdelkareem",
      "Yahya Firas"
    ],
    "poster": "/ajiuCAvkuPiRJ4E6ymKmOx9W1rD.jpg",
    "backdrop": "/3FqZlkKA2hs7YM0Zq8d8VwionWZ.jpg",
    "overview": "Based on Dexter Filkins’ resonant New Yorker article of the same name, about Marine Lu Lobello, haunted by memories of a deadly incident in Baghdad, whose journey of guilt and remorse leads him to reach out to Nora, the sole surviving member of the family he believes he may have harmed.",
    "source_url": "https://www.themoviedb.org/movie/1484085",
    "providers": {},
    "videos": [
      {
        "title": "Official Trailer",
        "key": "RBhp78Xt01w",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:43.933548+00:00"
  },
  {
    "id": "movie-1485646",
    "tmdb_id": 1485646,
    "kind": "movie",
    "title": "The Christmas Heartbeat",
    "release_date": "2026-09-29",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": null,
    "genres": [
      "Drama",
      "Comedy",
      "Romance"
    ],
    "moods": [
      "Alone",
      "Happy",
      "Relaxed",
      "Romantic"
    ],
    "director": "Lance Smith",
    "cast": [
      "Brittany Curran",
      "Hunter Sansone",
      "Beverly D''Angelo",
      "Joey Lawrence",
      "Courtney D''Angelo",
      "Chuck Fusca",
      "Rachael Thompson",
      "Mick Foley",
      "Daria Berenato",
      "Carrie Romero",
      "DJ Pryor"
    ],
    "poster": "/rr2f4zFUbbLEV8yPF8tDelwjzAP.jpg",
    "backdrop": null,
    "overview": "Following sudden cardiac arrest, Julia Winters is forced back to her Nashville hometown, where Christmas never fades and old wounds still linger. To truly move forward, she must confront the past she thought she’d left behind—and the future she never saw coming.",
    "source_url": "https://www.themoviedb.org/movie/1485646",
    "providers": {},
    "videos": [
      {
        "title": "The Christmas Heartbeat - Official Teaser",
        "key": "dNdjWFfXjaY",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:44.067624+00:00"
  },
  {
    "id": "movie-1496785",
    "tmdb_id": 1496785,
    "kind": "movie",
    "title": "Aadarsha Kutumbam",
    "release_date": "2026-10-09",
    "year": 2026,
    "language": "Telugu",
    "original_language": "Telugu",
    "edition_type": "original",
    "audio_languages": [
      "Telugu"
    ],
    "spoken_languages": [
      "Telugu"
    ],
    "runtime": 150,
    "genres": [
      "Family",
      "Action",
      "Comedy"
    ],
    "moods": [
      "Happy",
      "High energy",
      "Relaxed"
    ],
    "director": "Trivikram Srinivas",
    "cast": [
      "Venkatesh",
      "Srinidhi Shetty",
      "Nara Rohith",
      "Nivetha Pethuraj",
      "Yuvina Parthavi",
      "Raja Prajwal",
      "Rao Ramesh",
      "Satya",
      "Brahmaji",
      "Udaybir Sandhu",
      "Vennela Kishore",
      "Raghu Babu"
    ],
    "poster": "/4xyzmQj2SrocgWVlV1aCxeyCDsz.jpg",
    "backdrop": "/rzeJe8pONgRyalcTDM3gqXssqeM.jpg",
    "overview": "A seemingly flawless family at House No. 47 unravels after an incident reveals hidden tensions.",
    "source_url": "https://www.themoviedb.org/movie/1496785",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:44.051631+00:00"
  },
  {
    "id": "movie-1508168",
    "tmdb_id": 1508168,
    "kind": "movie",
    "title": "Bethlehem Kudumba Unit",
    "release_date": "2026-08-21",
    "year": 2026,
    "language": "Malayalam",
    "original_language": "Malayalam",
    "edition_type": "original",
    "audio_languages": [
      "Malayalam"
    ],
    "spoken_languages": [
      "Malayalam"
    ],
    "runtime": 155,
    "genres": [
      "Romance",
      "Comedy",
      "Drama"
    ],
    "moods": [
      "Romantic",
      "Happy",
      "Relaxed",
      "Alone"
    ],
    "director": "Girish A. D.",
    "cast": [
      "Nivin Pauly",
      "Mamitha Baiju",
      "Sangeeth Prathap",
      "Suresh Krishna",
      "Bindu Panicker",
      "Vinay Forrt",
      "Shyam Mohan",
      "Srindaa",
      "Roshan Shanavas",
      "Shameer Khan",
      "Meenakshi Raveendran",
      "Parvathy Ayyapadas"
    ],
    "poster": "/35ugTVgk8UpGSgTPUFD1CEOooIe.jpg",
    "backdrop": "/zii3j8dk78586q5yb9Ga9Lls0Tq.jpg",
    "overview": "Ashley''s homecoming from abroad takes an emotional turn when a wedding next door stirs memories of her first love, Justin.",
    "source_url": "https://www.themoviedb.org/movie/1508168",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:44.134866+00:00"
  },
  {
    "id": "movie-1514026",
    "tmdb_id": 1514026,
    "kind": "movie",
    "title": "Buddy",
    "release_date": "2026-08-27",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Spanish"
    ],
    "runtime": 95,
    "genres": [
      "Horror",
      "Comedy",
      "Fantasy"
    ],
    "moods": [
      "Happy",
      "Relaxed"
    ],
    "director": "Casper Kelly",
    "cast": [
      "Keegan-Michael Key",
      "Cristin Milioti",
      "Delaney Quinn",
      "Caleb Williams",
      "Madison Skyy Polan",
      "Tristan Borders",
      "Patton Oswalt",
      "Jimmica Collins",
      "Eric Bauza",
      "Topher Grace",
      "Bryson JonSteele",
      "Seamus Flynn"
    ],
    "poster": "/1BdZbNvl1SfrrX8J9X5tQzN6Ivu.jpg",
    "backdrop": "/ytoLEl5yDaxB8AtZ52uKWjaQ9ql.jpg",
    "overview": "A magical, singing orange unicorn holds his cast hostage in a surreal TV-show dimension, as he becomes more and more demented.",
    "source_url": "https://www.themoviedb.org/movie/1514026",
    "providers": {},
    "videos": [
      {
        "title": "Buddy The Sing-Along Version October 2",
        "key": "udPBHzBnXKA",
        "type": "Trailer"
      },
      {
        "title": "BUDDY Official Trailer (2026)",
        "key": "O1fNEHX9tSM",
        "type": "Trailer"
      },
      {
        "title": "Official Teaser 3",
        "key": "Pc9MbCNYn3k",
        "type": "Teaser"
      },
      {
        "title": "Official Teaser 2",
        "key": "2sBRb7Mbg0A",
        "type": "Teaser"
      },
      {
        "title": "Official Teaser",
        "key": "0mil0YgOtu8",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:44.152614+00:00"
  },
  {
    "id": "movie-1515692",
    "tmdb_id": 1515692,
    "kind": "movie",
    "title": "Baththa",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "Tamil",
    "original_language": "Tamil",
    "edition_type": "original",
    "audio_languages": [
      "Tamil"
    ],
    "spoken_languages": [
      "Tamil"
    ],
    "runtime": 159,
    "genres": [
      "Thriller",
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Balaji Tharaneetharan",
    "cast": [
      "Vijay Sethupathi",
      "Lijomol Jose",
      "Santhy Balachandran",
      "Vishnu Govindan",
      "Arjun Chidambaram",
      "Hari Krishnan",
      "Ajay Ghosh"
    ],
    "poster": "/cWY636zXGECkRHbrqhQdFyP9n69.jpg",
    "backdrop": "/lWHobZZO6S6pn7SUMAzzjgMncBI.jpg",
    "overview": "In 1986 Madras, a timid eight-year-old boy accidentally traps a feared gangster inside a deserted school toilet. As the gangster is forced to confront hunger, loneliness and his own vulnerability, an unlikely bond begins to grow between the two, changing their lives forever.",
    "source_url": "https://www.themoviedb.org/movie/1515692",
    "providers": {},
    "videos": [
      {
        "title": "Baththa Trailer | Vijay Sethupathi | Lijo Mol | Atlee | ‪@SaiAbhyankkar‬ | Balaji Tharaneetharan",
        "key": "QAMyuZSvqWI",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:44.238123+00:00"
  },
  {
    "id": "movie-1538926",
    "tmdb_id": 1538926,
    "kind": "movie",
    "title": "Dalit Subbaiah: Voice of the Rebels",
    "release_date": "2025-09-17",
    "year": 2025,
    "language": "Tamil",
    "original_language": "Tamil",
    "edition_type": "original",
    "audio_languages": [
      "Tamil"
    ],
    "spoken_languages": [
      "English",
      "Tamil"
    ],
    "runtime": 89,
    "genres": [
      "Documentary"
    ],
    "moods": [],
    "director": "MKP Gridaran",
    "cast": [
      "Pa. Ranjith",
      "Arivu",
      "Dalit Subbaiah",
      "Manoj Leonel Jahson"
    ],
    "poster": "/xm0AfE4X7qyb4KODgc9Db86GNBN.jpg",
    "backdrop": "/rOxnpTZieUuBF7ibmq3f3hA5pnE.jpg",
    "overview": "The award-winning documentary celebrates the legacy of Dalit Subbaiah, who attained prominence for his advocacy for the rights and empowerment of Dalits through revolutionary music and activism.",
    "source_url": "https://www.themoviedb.org/movie/1538926",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:44.249677+00:00"
  },
  {
    "id": "movie-1559764",
    "tmdb_id": 1559764,
    "kind": "movie",
    "title": "The Trial of Alec Baldwin",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 111,
    "genres": [
      "Documentary"
    ],
    "moods": [],
    "director": "Rory Kennedy",
    "cast": [
      "Alec Baldwin"
    ],
    "poster": null,
    "backdrop": "/aZzv8SADrXa2JCt39AWypC6e0Z7.jpg",
    "overview": "A provocative examination Alec Baldwin as he faces charges of manslaughter, with a cross-examination of the American legal system and the court of public opinion.",
    "source_url": "https://www.themoviedb.org/movie/1559764",
    "providers": {},
    "videos": [
      {
        "title": "THE TRIAL OF ALEC BALDWIN | OFFICIAL TRAILER",
        "key": "4V8MZy5Zl_U",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:44.343523+00:00"
  },
  {
    "id": "movie-1594279",
    "tmdb_id": 1594279,
    "kind": "movie",
    "title": "Robbin'' the Hood",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": null,
    "genres": [
      "Crime"
    ],
    "moods": [],
    "director": "Brett Bentman",
    "cast": [],
    "poster": "/voB75cpVfEn0C3ny3yDegLd4VTk.jpg",
    "backdrop": null,
    "overview": "Two brothers are roped into a scheme to rob from the rich and give to the poor, only to find their victims are not who they think they are.",
    "source_url": "https://www.themoviedb.org/movie/1594279",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:44.342317+00:00"
  },
  {
    "id": "movie-1596303",
    "tmdb_id": 1596303,
    "kind": "movie",
    "title": "The Last First: Winter K2",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Icelandic",
      "Urdu"
    ],
    "runtime": 98,
    "genres": [
      "Documentary"
    ],
    "moods": [],
    "director": "Amir Bar-Lev",
    "cast": [
      "John Snorri Sigurjónsson",
      "Muhammad Ali Sadpara",
      "Sajid Sadpara"
    ],
    "poster": "/6pavyVdI2z7PlOUwB7nlnhLRSgl.jpg",
    "backdrop": "/qRrOatipy002uFn4pPKGSAFS8SG.jpg",
    "overview": "A historic race to become the first to summit K2 in winter unravels into tragedy, exposing how ambition, ego, and the pursuit of glory can be as dangerous as the mountain itself.",
    "source_url": "https://www.themoviedb.org/movie/1596303",
    "providers": {},
    "videos": [
      {
        "title": "Official Trailer",
        "key": "zgGpyr5MFK8",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:44.345090+00:00"
  },
  {
    "id": "movie-1610703",
    "tmdb_id": 1610703,
    "kind": "movie",
    "title": "Infirmary",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [],
    "runtime": 85,
    "genres": [
      "Horror"
    ],
    "moods": [],
    "director": "Nicholas Pineda",
    "cast": [
      "Paul Syre",
      "Mark Anthony Williams",
      "Danielle Kennedy",
      "Corinna Wagner-Smith"
    ],
    "poster": "/bHiAp8WWHgfUrJmRnoiw4URYGcq.jpg",
    "backdrop": "/qkxk9URcK33HK54YSXFPQO8aqJH.jpg",
    "overview": "A guard vanished on his first night at an old psych hospital in 2023. His bodycam footage shows unexplainable incidents that continue to baffle investigators.",
    "source_url": "https://www.themoviedb.org/movie/1610703",
    "providers": {},
    "videos": [
      {
        "title": "Official Trailer",
        "key": "gN1LMAwyvGY",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:44.533368+00:00"
  },
  {
    "id": "movie-1624274",
    "tmdb_id": 1624274,
    "kind": "movie",
    "title": "Aaram",
    "release_date": "2026-09-25",
    "year": 2026,
    "language": "Malayalam",
    "original_language": "Malayalam",
    "edition_type": "original",
    "audio_languages": [
      "Malayalam"
    ],
    "spoken_languages": [
      "Malayalam"
    ],
    "runtime": 150,
    "genres": [
      "Crime",
      "Thriller",
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Rajesh Parameswaran",
    "cast": [
      "Saiju Kurup",
      "Siddique",
      "Askar Ali",
      "Sudhi Koppa",
      "Anju Kurian",
      "Sudheesh",
      "Unni Lalu",
      "Ajit Koshy",
      "Manoj K U",
      "Shaheen Siddique",
      "Appunni Sasi",
      "Meera Vasudevan"
    ],
    "poster": "/875X0bFgOlQg18KaUx7d6JWasuD.jpg",
    "backdrop": "/fJFEFibzPS8zX2NEP0Sn8JGq3zD.jpg",
    "overview": "An honest police officer finds himself ensnared in a web of guilt, fear, and moral conflict as institutional pressure and personal integrity collide.",
    "source_url": "https://www.themoviedb.org/movie/1624274",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:44.580563+00:00"
  },
  {
    "id": "movie-1628882",
    "tmdb_id": 1628882,
    "kind": "movie",
    "title": "Shabara",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Telugu",
    "original_language": "Telugu",
    "edition_type": "original",
    "audio_languages": [
      "Telugu"
    ],
    "spoken_languages": [
      "Kannada",
      "Telugu"
    ],
    "runtime": null,
    "genres": [
      "Adventure"
    ],
    "moods": [
      "High energy"
    ],
    "director": "Kilaru Prem Chand",
    "cast": [
      "Dheekshith Shetty",
      "Misha Narang",
      "Mohan Bhagath",
      "Bhushan Kalyan",
      "Rajeev Pillai",
      "Kritika singh"
    ],
    "poster": "/7jTgFnZi7dlsVTvFH5LffUPXPZq.jpg",
    "backdrop": null,
    "overview": "An adventure written in the stars and across time.",
    "source_url": "https://www.themoviedb.org/movie/1628882",
    "providers": {},
    "videos": [
      {
        "title": "Heartbeat Of Shabara Telugu Teaser - Dheekshithh Shetty | Misha Narang | Kilaru Prem Chand",
        "key": "AosfoO5wufI",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:44.571850+00:00"
  },
  {
    "id": "movie-1640396",
    "tmdb_id": 1640396,
    "kind": "movie",
    "title": "Prem Keetanu",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Hindi",
    "original_language": "Hindi",
    "edition_type": "original",
    "audio_languages": [
      "Hindi"
    ],
    "spoken_languages": [
      "Hindi"
    ],
    "runtime": null,
    "genres": [
      "Comedy",
      "Romance"
    ],
    "moods": [
      "Happy",
      "Relaxed",
      "Romantic"
    ],
    "director": "Apoorv Singh Karki",
    "cast": [
      "Veer Pahariya",
      "Aparshakti Khurana",
      "Aafia Syed",
      "Rakesh Bedi",
      "Nikhil Vijay"
    ],
    "poster": "/plgzRPjD2OsmMV4xXdMSykXfmrB.jpg",
    "backdrop": "/kFLbvQ7ZmBo4eZHk4FmA9PEWuk8.jpg",
    "overview": "A group of young men and their turbulent college life, where bad grades and hopelessness remain in the driver''s seat. Even as they pursue love, friendship and aspirations, the film promises to capture the current generation''s struggles and dreams in a light-hearted yet heartfelt manner.",
    "source_url": "https://www.themoviedb.org/movie/1640396",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:44.774206+00:00"
  },
  {
    "id": "movie-1654086",
    "tmdb_id": 1654086,
    "kind": "movie",
    "title": "The Influencer Project",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Danish"
    ],
    "runtime": 102,
    "genres": [
      "Horror",
      "Thriller"
    ],
    "moods": [],
    "director": "Mike Nybroe",
    "cast": [
      "Chiara King",
      "Luca Storm",
      "Mike Nybroe",
      "Jazmine Summer",
      "Alexandre Willaume"
    ],
    "poster": "/3yolfJrhMf8XvfKVlBB6Zetn2wS.jpg",
    "backdrop": "/q4WeLp7kmLAvHYpzQXEzlZWJMsn.jpg",
    "overview": "Influencer Chiara King travels to Copenhagen with a documentary crew promising an unfiltered look behind the glamorous business of online fame. But as the cameras and her devoted fans follow her every move, someone else is watching too. When an obsessive stalker begins closing in, the documentary mutates into something far more terrifying, blurring the line between content and evidence, follower and predator, fact and fiction.",
    "source_url": "https://www.themoviedb.org/movie/1654086",
    "providers": {},
    "videos": [
      {
        "title": "The Influencer Project Trailer (2026) | In UK Cinemas 16 October | Chiara King",
        "key": "6FjeyMfs2mY",
        "type": "Trailer"
      },
      {
        "title": "Official Trailer",
        "key": "q5DIxirBMx4",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:45.032155+00:00"
  },
  {
    "id": "movie-1669281",
    "tmdb_id": 1669281,
    "kind": "movie",
    "title": "Romanchakam",
    "release_date": "2026-09-02",
    "year": 2026,
    "language": "Telugu",
    "original_language": "Telugu",
    "edition_type": "original",
    "audio_languages": [
      "Telugu"
    ],
    "spoken_languages": [
      "Telugu"
    ],
    "runtime": 140,
    "genres": [
      "Romance",
      "Comedy",
      "Drama"
    ],
    "moods": [
      "Romantic",
      "Happy",
      "Relaxed",
      "Alone"
    ],
    "director": "Venu Gopal Reddy",
    "cast": [
      "Sumanth Prabhas",
      "Ananthika Sanilkumar",
      "Upendra Limaye",
      "Venkatesh Kakumanu",
      "Narendra Ravi",
      "Mani Aegurla",
      "Anudeep",
      "Satish Saripalli"
    ],
    "poster": "/p8NASLkwMuWJMzncvNViscP6hgj.jpg",
    "backdrop": "/z5Lm7BZ6yZ9PY6eHEsFss6pMdhx.jpg",
    "overview": "An entrepreneur hoping to make money off romance ends up falling in love. But when she blocks him on social media, he tries to reignite their spark.",
    "source_url": "https://www.themoviedb.org/movie/1669281",
    "providers": {},
    "videos": [
      {
        "title": "Trailer",
        "key": "SuHxIe7g-i4",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:45.227901+00:00"
  },
  {
    "id": "movie-1675219",
    "tmdb_id": 1675219,
    "kind": "movie",
    "title": "Forever, This Ring",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": null,
    "genres": [
      "Drama",
      "Thriller"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Chris Stokes",
    "cast": [
      "Taye Diggs",
      "Erica Mena",
      "Loretta Devine",
      "Marques Houston",
      "Charles Malik Whitfield",
      "La''Myia Good"
    ],
    "poster": null,
    "backdrop": null,
    "overview": "Maveric Collins, a successful entrepreneur and playboy, has promised to never get married — until he meets the woman of his dreams and changes his mind. But when they get married, he finds out she’s actually not who he thought she was. “Will the woman he once loved go away calmly, or will this end in a deadly divorce?”",
    "source_url": "https://www.themoviedb.org/movie/1675219",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:45.215258+00:00"
  },
  {
    "id": "movie-1703067",
    "tmdb_id": 1703067,
    "kind": "movie",
    "title": "Bail",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Kannada",
    "original_language": "Kannada",
    "edition_type": "original",
    "audio_languages": [
      "Kannada"
    ],
    "spoken_languages": [
      "Kannada"
    ],
    "runtime": 158,
    "genres": [
      "Action",
      "Drama"
    ],
    "moods": [
      "High energy",
      "Alone"
    ],
    "director": "Pavan Wadeyar",
    "cast": [
      "Shiva Rajkumar",
      "Sai Kumar",
      "Jayaram",
      "Gopalkrishna Deshpande",
      "Ramesh Indira",
      "Dheekshith Shetty",
      "Niveditha Gowda"
    ],
    "poster": "/i25WZe55h5TB0tNoXM3x0O7SFIw.jpg",
    "backdrop": null,
    "overview": "After a long wait for justice in a case that affected him personally, retired commissioner Vijay Kumar becomes an outlaw who serves justice.",
    "source_url": "https://www.themoviedb.org/movie/1703067",
    "providers": {},
    "videos": [
      {
        "title": "Bail - Official Trailer | Dr. Shiva Rajkumar | Pavan Wadeyar | KVN Productions",
        "key": "ToHtQLp0SnY",
        "type": "Trailer"
      },
      {
        "title": "Bail - Official Teaser | Dr. Shiva Rajkumar | Pavan Wadeyar | KVN Productions",
        "key": "0RMN4t71MPA",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:45.534857+00:00"
  },
  {
    "id": "movie-1708524",
    "tmdb_id": 1708524,
    "kind": "movie",
    "title": "Feel The Burn",
    "release_date": "2026-09-30",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 77,
    "genres": [
      "Drama",
      "Action",
      "Thriller"
    ],
    "moods": [
      "Alone",
      "High energy"
    ],
    "director": "Freddy Long",
    "cast": [
      "Stephen Conner",
      "LaToya-Patrice Suber",
      "Shannyn Stallworth",
      "Ciel Noir",
      "Camille Fairbanks",
      "Kerrene Campbell"
    ],
    "poster": "/bxoM3tsnD4RVogTww84jQveyeaM.jpg",
    "backdrop": "/zQvZnLotPtqDgCC9feqTwgwZqEe.jpg",
    "overview": "Feel the Burn follows rival spies LaShay and Vivian, two elite operatives who are forced to reunite for a mission that tests their skill, loyalty, and hearts. Their target is Rudy, a charismatic operative with a shadowed past, with whom each has shared secretive missions under different identities across the globe.",
    "source_url": "https://www.themoviedb.org/movie/1708524",
    "providers": {},
    "videos": [
      {
        "title": "FEEL THE BURN | Official Trailer — Their Target Is the Man They Both Love",
        "key": "uKZBKg45TzQ",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:45.790084+00:00"
  },
  {
    "id": "movie-1711918",
    "tmdb_id": 1711918,
    "kind": "movie",
    "title": "Adore Him",
    "release_date": "2026-10-04",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": null,
    "genres": [
      "Documentary",
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Donald J. Johnson",
    "cast": [
      "Robert Spitzer",
      "Charbel Grbavac",
      "Chris Stefanick",
      "John Riccardo",
      "Mike Aquilina",
      "Harold Burke-Sivers",
      "Donald H. Calloway",
      "Oscar Delgado",
      "Barbara Heil",
      "Mark Hart",
      "Corey Cannon",
      "Adele Anaya"
    ],
    "poster": "/2U2WAvmT0l3xCF4c7bhvNGgf6Rs.jpg",
    "backdrop": "/rqcFc1E020D1e0hQqLUhyFlJBpQ.jpg",
    "overview": "Through cinematic reenactments that span salvation history and intimate modern-day interviews from around the world, this film explores the transforming power of meeting the Creator of the Universe face to face. From encountering the Ark of the Covenant as it traveled across the wilderness to bumping into Jesus as he taught in the marketplace, this story builds to a culmination in the Eucharist, and today millions are finding out how much God truly loves them as they adore Him in the Blessed Sacrament. He is here. Will you come?",
    "source_url": "https://www.themoviedb.org/movie/1711918",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:45.786899+00:00"
  },
  {
    "id": "movie-1726314",
    "tmdb_id": 1726314,
    "kind": "movie",
    "title": "Maharashtra Epstein Files",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Marathi",
    "original_language": "Marathi",
    "edition_type": "original",
    "audio_languages": [
      "Marathi"
    ],
    "spoken_languages": [
      "Marathi"
    ],
    "runtime": null,
    "genres": [
      "Crime",
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Swaroop Sawant",
    "cast": [
      "Deepali Sayed",
      "Uday Tikekar"
    ],
    "poster": "/tEtkI9bIPn21IEVLLUEhXQunnLr.jpg",
    "backdrop": "/5zzT4QySSOGE1vGiM2E00BeMTAw.jpg",
    "overview": "Plot TBA; inspired by the real-life scandal surrounding the self-styled godman Ashok Kharat alias ''Captain''.",
    "source_url": "https://www.themoviedb.org/movie/1726314",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:46.104158+00:00"
  },
  {
    "id": "movie-1726972",
    "tmdb_id": 1726972,
    "kind": "movie",
    "title": "Pinaka",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Kannada",
    "original_language": "Kannada",
    "edition_type": "original",
    "audio_languages": [
      "Kannada"
    ],
    "spoken_languages": [
      "Kannada",
      "Telugu"
    ],
    "runtime": null,
    "genres": [
      "Action",
      "Drama"
    ],
    "moods": [
      "High energy",
      "Alone"
    ],
    "director": "B. Dhananjay",
    "cast": [
      "Ganesh"
    ],
    "poster": "/nQpYdc2i4PyUfSK6W9oJamNYQDo.jpg",
    "backdrop": "/aAWOH2VWweGm3eTtHb17AiCoOAb.jpg",
    "overview": "Pinaka (2026), Action Drama Fantasy Period Thriller in Kannada language",
    "source_url": "https://www.themoviedb.org/movie/1726972",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:46.110384+00:00"
  },
  {
    "id": "movie-1727033",
    "tmdb_id": 1727033,
    "kind": "movie",
    "title": "BOMBAY STORIES",
    "release_date": "2026-09-28",
    "year": 2026,
    "language": "Hindi",
    "original_language": "Hindi",
    "edition_type": "original",
    "audio_languages": [
      "Hindi"
    ],
    "spoken_languages": [
      "Hindi"
    ],
    "runtime": 124,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Rahhat Shah Kazmi",
    "cast": [
      "Monica Aggarwal",
      "Bilal Ahamad Bhagat",
      "Anupriya Goenka",
      "Gargi Duggal",
      "Mouni Roy",
      "Rahhat Shah Kazmi",
      "Faizan Khan",
      "Shoib Nikash Shah",
      "Sushmita Singh",
      "Rrahul Sudhir"
    ],
    "poster": "/7SeNqtIi5lpVzs9GAcErgXqkmkU.jpg",
    "backdrop": "/m6TSPZj4rH8KJGCrIYyAw5467wH.jpg",
    "overview": "Adapted from the short stories of Pakistani writer Saadat Hasan Manto, the film interweaves the lives of three sex workers and their pimps.",
    "source_url": "https://www.themoviedb.org/movie/1727033",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:46.147104+00:00"
  },
  {
    "id": "movie-1727563",
    "tmdb_id": 1727563,
    "kind": "movie",
    "title": "Ohh My Dog",
    "release_date": "2026-08-07",
    "year": 2026,
    "language": "Hindi",
    "original_language": "Hindi",
    "edition_type": "original",
    "audio_languages": [
      "Hindi"
    ],
    "spoken_languages": [
      "Hindi"
    ],
    "runtime": 150,
    "genres": [
      "Drama",
      "Family"
    ],
    "moods": [
      "Alone",
      "Happy"
    ],
    "director": "Amit Rai",
    "cast": [
      "Maahi Rai",
      "Pankaj Tripathi",
      "Pavan Malhotra",
      "Geeta Agrawal Sharma",
      "Rajesh Kumar",
      "Shreedhar Dubey",
      "Jitendra Joshi",
      "Bullu Kumar",
      "Sulakshana Baruah",
      "Prashant Kashyap",
      "Shashie Vermaa",
      "Vijay Mishra"
    ],
    "poster": "/3zVHaUphvyc3O5dDEkzJe9Faf3P.jpg",
    "backdrop": "/nOQYly08Rv5fepk67i4wy43Oyyf.jpg",
    "overview": "In Assam, 14-year-old Apu embarks on a desperate quest to rescue his beloved dog, Momo, after he is kidnapped. Elsewhere, in Bihar, a devoted dog named Oscar sets out on a perilous journey to find his kidnapped owner, a 15-year-old child labourer. As their journeys unfold, it becomes clear that the two kidnappings may be connected to a larger, sinister plan.",
    "source_url": "https://www.themoviedb.org/movie/1727563",
    "providers": {},
    "videos": [
      {
        "title": "Ohh My Dog | Official Trailer",
        "key": "Hkv1-F5-EaI",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:46.446058+00:00"
  },
  {
    "id": "movie-1732327",
    "tmdb_id": 1732327,
    "kind": "movie",
    "title": "Maaruvesham",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "Tamil",
    "original_language": "Tamil",
    "edition_type": "original",
    "audio_languages": [
      "Tamil"
    ],
    "spoken_languages": [
      "Tamil"
    ],
    "runtime": null,
    "genres": [
      "Thriller",
      "Drama",
      "Mystery"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Srini",
    "cast": [
      "Vaibhav",
      "Viyana",
      "Ramki",
      "Munishkanth",
      "George Mariyan",
      "Livingston",
      "Vivek Prasanna",
      "Indumathi Manikandan",
      "George Vijay Nelson",
      "Sebastian Antony",
      "Mu Ramaswamy",
      "Cell Murugan"
    ],
    "poster": "/wKnOugdY4gNAmAjUa605zpNR5px.jpg",
    "backdrop": "/opqmW90PRZo28tWFLqW8a59fqUT.jpg",
    "overview": "",
    "source_url": "https://www.themoviedb.org/movie/1732327",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:46.554919+00:00"
  },
  {
    "id": "movie-1735270",
    "tmdb_id": 1735270,
    "kind": "movie",
    "title": "Premada Oorali",
    "release_date": "2026-09-25",
    "year": 2026,
    "language": "Kannada",
    "original_language": "Kannada",
    "edition_type": "original",
    "audio_languages": [
      "Kannada"
    ],
    "spoken_languages": [
      "Kannada"
    ],
    "runtime": 155,
    "genres": [
      "Romance",
      "Music",
      "Family",
      "Drama"
    ],
    "moods": [
      "Romantic",
      "Happy",
      "Alone"
    ],
    "director": "Manoj Kumar",
    "cast": [
      "Rangayana Raghu",
      "Shri Mahadev",
      "Thapaswini",
      "Ramika Shivu",
      "Ilaa Vitla",
      "Devendra Naidu",
      "Govinde Gowda",
      "Abhishek Kalmani V",
      "Suvish",
      "Swathi Gurudutt"
    ],
    "poster": "/d3tfAVRB9baqZqFnV6wPvqZnuzi.jpg",
    "backdrop": null,
    "overview": "Premada Oorali is a heartfelt love story set in picturesque villages in the 2020s. The film intertwines romance and family drama, exploring the relationships between a father and son, as well as a boy and girl, as they navigate through intriguing, yet relatable, relationship challenges.",
    "source_url": "https://www.themoviedb.org/movie/1735270",
    "providers": {},
    "videos": [
      {
        "title": "PREMADA OORALI - Official Title Teaser | Shree Raam | Rangayana Raghu | JRM Studio Exclusive",
        "key": "271GZatiFG0",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:47.288581+00:00"
  },
  {
    "id": "movie-1735283",
    "tmdb_id": 1735283,
    "kind": "movie",
    "title": "Yaar Jigree Kasooti Degree",
    "release_date": "2026-08-07",
    "year": 2026,
    "language": "Punjabi",
    "original_language": "Punjabi",
    "edition_type": "original",
    "audio_languages": [
      "Punjabi"
    ],
    "spoken_languages": [
      "Punjabi"
    ],
    "runtime": 168,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Rabby Tiwana, Gurbir Singh",
    "cast": [
      "Pukhraj Bhalla",
      "Amrit Amby",
      "Hashneen Chauhan",
      "Pawan",
      "Lucky Dhaliwal",
      "Arvinder Bhatti",
      "Karanvir Deol",
      "Aman Jot Kaur"
    ],
    "poster": "/7AAXgFL4G164yxpQhNBMtrS0N3x.jpg",
    "backdrop": "/4pF248kabSZGxgFji51WiJvpRfU.jpg",
    "overview": "Five estranged college friends reunite years later when an invitation brings them back to campus. As they revive a forgotten youth festival, old bonds return, buried emotions resurface, and their shared past begins to shape their present.",
    "source_url": "https://www.themoviedb.org/movie/1735283",
    "providers": {},
    "videos": [
      {
        "title": "Yaar Jigree Kasooti Degree (The Film) | Official Trailer | In Cinemas on 7 August",
        "key": "m8mz40-kzR0",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:46.834518+00:00"
  },
  {
    "id": "movie-1751736",
    "tmdb_id": 1751736,
    "kind": "movie",
    "title": "Ameer Log",
    "release_date": "2026-08-21",
    "year": 2026,
    "language": "Telugu",
    "original_language": "Telugu",
    "edition_type": "original",
    "audio_languages": [
      "Telugu"
    ],
    "spoken_languages": [],
    "runtime": 140,
    "genres": [
      "Comedy",
      "Drama"
    ],
    "moods": [
      "Happy",
      "Relaxed",
      "Alone"
    ],
    "director": "Ramana Reddy Soma",
    "cast": [
      "Hari Munnangi",
      "Sasidhar Kocharlakota",
      "Manoj Aavula",
      "Vedha Jalandharr",
      "Ravan Nitturu",
      "Sai Yogi",
      "Kommidi Vishwender Reddy",
      "Pawon Ramesh"
    ],
    "poster": "/3GeLO1YuFbXklGouyTXx9VzxRl6.jpg",
    "backdrop": "/CDuO5a0suMjCegrWSEBnRBzoUr.jpg",
    "overview": "Three carefree friends from a bustling Hyderabad basti spend their days wandering narrow lanes, sharing plates of biryani, and dreaming of a better life. When an old cook''s secret recipe brings unexpected success their way, they must choose between fleeting fame and the enduring value of friendship, memories, and the taste of home.",
    "source_url": "https://www.themoviedb.org/movie/1751736",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1751736-ameer-log/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/gMZdpavHmxFNnLpMHwVxfqeux2g.png",
            "provider_id": 119,
            "provider_name": "Amazon Prime Video",
            "display_priority": 1
          },
          {
            "logo_path": "/tpwTT1FpWqLLhxUfAuDavIXDDfI.png",
            "provider_id": 2100,
            "provider_name": "Amazon Prime Video with Ads",
            "display_priority": 70
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Ameerlog Official Trailer | Ramana Reddy | Madhavi Reddy | Smaran Sai | Awwal Audio",
        "key": "okI4cMmgFs8",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:47.389529+00:00"
  },
  {
    "id": "movie-1752883",
    "tmdb_id": 1752883,
    "kind": "movie",
    "title": "Kitti",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Tamil",
    "original_language": "Tamil",
    "edition_type": "original",
    "audio_languages": [
      "Tamil"
    ],
    "spoken_languages": [],
    "runtime": 120,
    "genres": [
      "Thriller",
      "Mystery"
    ],
    "moods": [],
    "director": "Nedumaran Mohandoss",
    "cast": [
      "Ashok Kumar Balakrishnan",
      "Thirumaran Mohandoss",
      "Arjoona Duraisamy",
      "Nisha Ishmeet",
      "Sangavi Dharmaraj",
      "Simu Advani",
      "Y. G. Mahendran",
      "Aravindraj R",
      "Cuddalore Siva",
      "Dr. R.Pandiyan"
    ],
    "poster": "/9TOunLTr9xm3ZjSfdM7pWdxpdcJ.jpg",
    "backdrop": "/2o1ViPlWJfx33tWXbs7ng9EBOmd.jpg",
    "overview": "A psychological thriller that explores the fragile boundaries between reality, fear, and the human mind. When an unexpected incident disrupts a seemingly ordinary life, the protagonist is drawn into a disturbing chain of events where nothing is what it appears to be. As reality begins to blur, hidden truths slowly emerge, forcing him to confront his deepest fears and question his own perception of what is real.",
    "source_url": "https://www.themoviedb.org/movie/1752883",
    "providers": {},
    "videos": [
      {
        "title": "KITTI Movie Teaser | #MurugaaASHOK as #AKB || Thirumaran | Nisha | Sangavi | Simuadvani.",
        "key": "ya26mp1dBHw",
        "type": "Teaser"
      }
    ],
    "imported_at": "2026-10-02T07:14:47.494988+00:00"
  },
  {
    "id": "movie-1755291",
    "tmdb_id": 1755291,
    "kind": "movie",
    "title": "NAZA",
    "release_date": "2026-09-25",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "Hebrew",
      "English"
    ],
    "runtime": 80,
    "genres": [
      "Documentary"
    ],
    "moods": [],
    "director": "Yuval Abraham, Rachel Szor",
    "cast": [
      "Yuval Abraham"
    ],
    "poster": "/b4Gyj8VRoJAeU13jfKPuOTMr5GL.jpg",
    "backdrop": "/7EzH0dlEN9OZWWBXBWwT5PbMNUz.jpg",
    "overview": "In secret conversations on the rooftops of Tel Aviv at night, the systems behind Israel''s calculated mass killing of Palestinian civilians in Gaza are revealed by the people who designed and operated them.",
    "source_url": "https://www.themoviedb.org/movie/1755291",
    "providers": {},
    "videos": [
      {
        "title": "NAZA Introduction with Producers James Wilson and Harry Davies",
        "key": "HgGR59tmy7U",
        "type": "Featurette"
      },
      {
        "title": "Yuval Abraham and Rachel Szor on NAZA",
        "key": "K-b4DxbhQmY",
        "type": "Featurette"
      },
      {
        "title": "Exclusive Trailer [Subtitled]",
        "key": "40KW6knYMo4",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:47.681558+00:00"
  },
  {
    "id": "movie-1757506",
    "tmdb_id": 1757506,
    "kind": "movie",
    "title": "Crooked Miles",
    "release_date": "2026-09-29",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [],
    "runtime": null,
    "genres": [
      "Horror",
      "Drama",
      "Fantasy"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Rob Rotondo",
    "cast": [
      "Johnny Cicco",
      "Ethan Boucher",
      "Christèle Cervelle",
      "William Galatis",
      "Claire Kennedy",
      "Molly Jane McCarthy",
      "Sarah-Doe Osborne",
      "Tom Paolino",
      "Kevin O. Peterson",
      "Anna Rizzo",
      "Devin Turcotte",
      "David Weindel"
    ],
    "poster": "/2uHnVT80PJKgWPii7OX1tpB8uTQ.jpg",
    "backdrop": null,
    "overview": "Desperate people receive a mystical gift that grants wishes, collects souls, and creates monsters.",
    "source_url": "https://www.themoviedb.org/movie/1757506",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1757506-crooked-miles/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          }
        ]
      }
    },
    "videos": [
      {
        "title": "CROOKED MILES - Official Trailer (2026) Supernatural Horror",
        "key": "2F8UOu8_bZk",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:47.862368+00:00"
  },
  {
    "id": "movie-1758536",
    "tmdb_id": 1758536,
    "kind": "movie",
    "title": "The Widower: ''Til Death Do Us Part",
    "release_date": "2026-09-30",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 91,
    "genres": [
      "Documentary"
    ],
    "moods": [],
    "director": "Chris Smith",
    "cast": [],
    "poster": "/8MmN3JmgscGiAP3bUlrc2rLsGDq.jpg",
    "backdrop": "/kejOti7YfpTr88Y4fWnd3UVDr8e.jpg",
    "overview": "A journalist and a detective uncover the truth about a killer whose charm masked a trail of failed marriages and suspicious deaths.",
    "source_url": "https://www.themoviedb.org/movie/1758536",
    "providers": {
      "IN": {
        "link": "https://www.themoviedb.org/movie/1758536-the-widower-til-death-do-us-part/watch?locale=IN",
        "flatrate": [
          {
            "logo_path": "/rK1KljqmbvO9HQa1PBFLILWah72.png",
            "provider_id": 8,
            "provider_name": "Netflix",
            "display_priority": 0
          }
        ]
      },
      "US": {
        "link": "https://www.themoviedb.org/movie/1758536-the-widower-til-death-do-us-part/watch?locale=US",
        "flatrate": [
          {
            "logo_path": "/rK1KljqmbvO9HQa1PBFLILWah72.png",
            "provider_id": 8,
            "provider_name": "Netflix",
            "display_priority": 3
          },
          {
            "logo_path": "/eGUwOOIxcazwEBxqJpSN5sWEu6V.png",
            "provider_id": 1796,
            "provider_name": "Netflix Standard with Ads",
            "display_priority": 150
          }
        ]
      }
    },
    "videos": [
      {
        "title": "Official Trailer",
        "key": "2Xn881UkR3s",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:48.011934+00:00"
  },
  {
    "id": "movie-1760767",
    "tmdb_id": 1760767,
    "kind": "movie",
    "title": "Morbid Weekend",
    "release_date": "2026-09-30",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 68,
    "genres": [],
    "moods": [],
    "director": "Chris Shields",
    "cast": [
      "Rosie WIlt",
      "Sarah Fensom",
      "Greg Diaz",
      "Trevor Coleman",
      "Joshua Tabbia",
      "Yun",
      "Rogers DeCoud"
    ],
    "poster": "/f5XPNsr9bpO0aexGZVRijp6fCTd.jpg",
    "backdrop": "/vRPYWrdi55huXwwoXf7EYf6Uh7o.jpg",
    "overview": "A pizza delivery person dies on the job and a series of strange events follow.",
    "source_url": "https://www.themoviedb.org/movie/1760767",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:48.014566+00:00"
  },
  {
    "id": "movie-1767362",
    "tmdb_id": 1767362,
    "kind": "movie",
    "title": "Tomorrow Protocol",
    "release_date": "2026-09-14",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Urdu"
    ],
    "runtime": 141,
    "genres": [
      "Animation",
      "Action"
    ],
    "moods": [
      "Relaxed",
      "High energy"
    ],
    "director": "Seth Domanski, Jonah Krugman Howard",
    "cast": [
      "Jonah Krugman Howard",
      "Josie Cuthbertson",
      "Colton Stiles",
      "Patrick Farmer",
      "Angelo B. David",
      "Beth Domanski",
      "Kyle Disbrow",
      "Sylvia Grass",
      "Jordan Young",
      "Matt McMahon",
      "Simone Griggs",
      "Chance Johnson"
    ],
    "poster": "/guX0B1x23V3VEKLP1rNQ7LUrCz1.jpg",
    "backdrop": null,
    "overview": "A nuclear strike on Mars leads to a war-torn America with a rogue dictator and a synthetic kaiju at the forefront.",
    "source_url": "https://www.themoviedb.org/movie/1767362",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:48.414641+00:00"
  },
  {
    "id": "movie-1772825",
    "tmdb_id": 1772825,
    "kind": "movie",
    "title": "Peter Rebello",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Hindi",
    "original_language": "Hindi",
    "edition_type": "original",
    "audio_languages": [
      "Hindi"
    ],
    "spoken_languages": [
      "Hindi"
    ],
    "runtime": 160,
    "genres": [
      "Thriller",
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Aaradhya Korgaonkar",
    "cast": [
      "Aaradhya Korgaonkar",
      "Aditya Gulati",
      "Kavita Joshi",
      "Sharvee Kulkarni",
      "Geetesh Menon",
      "Umesh Thakur"
    ],
    "poster": "/yTcNqaCx0ldBkLuk3cYvzKmsBxS.jpg",
    "backdrop": null,
    "overview": "Thriller/ Drama",
    "source_url": "https://www.themoviedb.org/movie/1772825",
    "providers": {},
    "videos": [
      {
        "title": "Peter Rebello | Official Trailer | Ambitious Guy",
        "key": "LC1sjtTQ888",
        "type": "Trailer"
      },
      {
        "title": "PETER REBELLO | Official Teaser | Ambitious Guy",
        "key": "zl34YQQkCSQ",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:49.715099+00:00"
  },
  {
    "id": "movie-1773855",
    "tmdb_id": 1773855,
    "kind": "movie",
    "title": "The Watergate Caper: Richard Nixon and the Death of the American Dream",
    "release_date": "2026-09-18",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English"
    ],
    "runtime": 105,
    "genres": [
      "History",
      "Documentary",
      "Crime"
    ],
    "moods": [],
    "director": "Shane O''Sullivan",
    "cast": [
      "Richard Nixon",
      "Daniel Ellsberg",
      "Richard Helms",
      "Harry Shearer",
      "G. Gordon Liddy",
      "E. Howard Hunt",
      "Robert Redford",
      "Warren Beatty",
      "Earl J. Silbert",
      "Rolando Martinez",
      "James McCord",
      "Angelo Lano"
    ],
    "poster": "/qfAdQpM15m1vT69H7KrseCrY8hv.jpg",
    "backdrop": "/k5EBqCaBS1Jek1O2l4CnquoEpYB.jpg",
    "overview": "The Watergate Caper is an archival documentary, narrated by Harry Shearer (This is Spinal Tap), tracing the rise and fall of Nixon from the presidential primaries of 1968 through the Watergate break-in of June 1972 to his resignation two years later, killing trust in the political process and the American presidency in the wake of the Vietnam War.  The film draws on hundreds of hours of TV news taped off-air by the Nixon White House to tell the untold story of the Watergate burglars. How did tapping the wrong phone with a bug that didn''t work lead to their arrests and Nixon''s resignation?  It also explores representations of the Nixon years in popular culture, using the music, commercials, and cinema of the era to evoke a fevered political landscape of culture wars, dirty tricks, paranoia and assassination.",
    "source_url": "https://www.themoviedb.org/movie/1773855",
    "providers": {
      "US": {
        "link": "https://www.themoviedb.org/movie/1773855-the-watergate-caper-richard-nixon-and-the-death-of-the-american-dream/watch?locale=US",
        "rent": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ],
        "buy": [
          {
            "logo_path": "/jn6TLbtaTZntTRX9UYucHJvpQx1.png",
            "provider_id": 10,
            "provider_name": "Amazon Video",
            "display_priority": 8
          },
          {
            "logo_path": "/qdEGArH3lKfFnAtYXMkSYk5wxuG.png",
            "provider_id": 2,
            "provider_name": "Apple TV Store",
            "display_priority": 9
          },
          {
            "logo_path": "/aZRENwYILujqs0RVOZutTh0BVGV.png",
            "provider_id": 3,
            "provider_name": "Google Play Movies",
            "display_priority": 20
          },
          {
            "logo_path": "/5Maob4o5w8oZnNeYpCDyVFD3M7X.png",
            "provider_id": 192,
            "provider_name": "YouTube",
            "display_priority": 21
          },
          {
            "logo_path": "/wpOt6x0dRxTrIzuBosto4LGd7E9.png",
            "provider_id": 7,
            "provider_name": "Fandango At Home",
            "display_priority": 37
          }
        ]
      }
    },
    "videos": [
      {
        "title": "The Watergate Caper trailer",
        "key": "pD234cV2tow",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:48.925853+00:00"
  },
  {
    "id": "movie-1776596",
    "tmdb_id": 1776596,
    "kind": "movie",
    "title": "Izhakalkkappuram",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Malayalam",
    "original_language": "Malayalam",
    "edition_type": "original",
    "audio_languages": [
      "Malayalam"
    ],
    "spoken_languages": [
      "Malayalam"
    ],
    "runtime": null,
    "genres": [
      "Drama"
    ],
    "moods": [
      "Alone"
    ],
    "director": "Venu Nair",
    "cast": [
      "Dinesh Panicker",
      "Gautami Kaur",
      "Vanjiyoor Praveen Kumar"
    ],
    "poster": "/1qrMc67VBShpi5DTTK7QELqil6e.jpg",
    "backdrop": "/28pz8mANxA5f0LWC9RNBv0FduOj.jpg",
    "overview": "In an ancestral home, Dr. Ananth Sivan, an ageing Gandhian scholar, holds firmly to his lifelong beliefs, while his filmmaker daughter Karthi begins to question his convictions. Through their everyday interactions, their relationship unfolds as they navigate the delicate space between ideals, belief, and empathy.",
    "source_url": "https://www.themoviedb.org/movie/1776596",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:49.379382+00:00"
  },
  {
    "id": "movie-1777752",
    "tmdb_id": 1777752,
    "kind": "movie",
    "title": "A Day In The Life Of Zack: A Spicy Sequel",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [],
    "runtime": null,
    "genres": [
      "Adventure"
    ],
    "moods": [
      "High energy"
    ],
    "director": "The Spice King",
    "cast": [
      "Zack Baumann"
    ],
    "poster": "/tIryooSv9h2wZ3gFm1z7yIT2UDW.jpg",
    "backdrop": "/6jYovnytKrYgGsTNk6mSwE8fyfT.jpg",
    "overview": "A cinematic step up to Zack''s life as he goes through his daily life",
    "source_url": "https://www.themoviedb.org/movie/1777752",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:49.592340+00:00"
  },
  {
    "id": "movie-1778410",
    "tmdb_id": 1778410,
    "kind": "movie",
    "title": "Isky",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [],
    "runtime": 70,
    "genres": [
      "Documentary"
    ],
    "moods": [],
    "director": "Cheyanne Kane",
    "cast": [
      "Ed Iskenderian"
    ],
    "poster": "/zmrS7ZVjWCNQO54LUjynUuo0cD2.jpg",
    "backdrop": null,
    "overview": "ISKY follows racing pioneer Ed Iskenderian and the fearless gearheads who turned hot-rodding into a cultural revolution. From humble beginnings to motorsports legend, Edward helped redefine speed and American car culture.",
    "source_url": "https://www.themoviedb.org/movie/1778410",
    "providers": {},
    "videos": [
      {
        "title": "ISKY | Official Trailer (2026) — On Digital OCTOBER 2",
        "key": "UIOeOyEIENE",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:49.839160+00:00"
  },
  {
    "id": "movie-1783048",
    "tmdb_id": 1783048,
    "kind": "movie",
    "title": "Aali Mothi Shahani",
    "release_date": "2026-10-02",
    "year": 2026,
    "language": "Marathi",
    "original_language": "Marathi",
    "edition_type": "original",
    "audio_languages": [
      "Marathi"
    ],
    "spoken_languages": [],
    "runtime": null,
    "genres": [],
    "moods": [],
    "director": "",
    "cast": [],
    "poster": "/fQElkxDq5NKHmQJ0EsSmuRcX23d.jpg",
    "backdrop": "/rOrg2zwDLlmOSa0xblCNWitvpuG.jpg",
    "overview": "a young girl who makes an innocent wish to Lord Ganesha to grow up into an adult so she can make her own choices and do whatever she desires.",
    "source_url": "https://www.themoviedb.org/movie/1783048",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:50.174486+00:00"
  },
  {
    "id": "movie-1783630",
    "tmdb_id": 1783630,
    "kind": "movie",
    "title": "There Are No Rules",
    "release_date": "2026-10-01",
    "year": 2026,
    "language": "English",
    "original_language": "English",
    "edition_type": "original",
    "audio_languages": [
      "English"
    ],
    "spoken_languages": [
      "English",
      "Spanish"
    ],
    "runtime": 101,
    "genres": [
      "Documentary",
      "Science Fiction"
    ],
    "moods": [],
    "director": "Cade Tucker",
    "cast": [
      "Cade Tucker"
    ],
    "poster": "/uyeCzbb2p9gsWXgrRtjnP9OwrN5.jpg",
    "backdrop": null,
    "overview": "After a freak sun incident leaves the world without color, one man is inspired to quit smoking.",
    "source_url": "https://www.themoviedb.org/movie/1783630",
    "providers": {},
    "videos": [],
    "imported_at": "2026-10-02T07:14:50.378260+00:00"
  },
  {
    "id": "movie-1784507",
    "tmdb_id": 1784507,
    "kind": "movie",
    "title": "Basant Kaur",
    "release_date": "2026-09-30",
    "year": 2026,
    "language": "Punjabi",
    "original_language": "Punjabi",
    "edition_type": "original",
    "audio_languages": [
      "Punjabi"
    ],
    "spoken_languages": [
      "Punjabi"
    ],
    "runtime": 105,
    "genres": [
      "Crime",
      "Thriller"
    ],
    "moods": [],
    "director": "Mehraaj Singh",
    "cast": [
      "Loveneet Kaur",
      "Preet Sukh",
      "Sanju Solanki",
      "Baljinder Kaur"
    ],
    "poster": "/xhiYc0RgRm0rXe0BepfJEdRnYG7.jpg",
    "backdrop": "/sqMmILJBMxpyzi615qHix2FT6ou.jpg",
    "overview": "Basant Kaur dreams of representing India in kabaddi, but her life changes after she is sexually assaulted and later betrayed again. Pregnant and traumatized, she survives on the streets until her former classmate Fateh takes her home and cares for her and her newborn child. As Basant recovers her memories, she decides to fight for justice against those who harmed her.",
    "source_url": "https://www.themoviedb.org/movie/1784507",
    "providers": {},
    "videos": [
      {
        "title": "Basant (Official Trailer-1) | Loveneet Kaur | Preet Sukh | Sanju Solanki | New Movie Teaser 2026",
        "key": "vQoM78DrUOA",
        "type": "Trailer"
      }
    ],
    "imported_at": "2026-10-02T07:14:51.170348+00:00"
  }
]'::jsonb)
on conflict(id) do update set
 release_date=coalesce(titles.release_date,excluded.release_date),
 runtime=coalesce(titles.runtime,excluded.runtime),
 poster=coalesce(nullif(titles.poster,''),excluded.poster),
 backdrop=coalesce(nullif(titles.backdrop,''),excluded.backdrop),
 director=coalesce(nullif(titles.director,''),excluded.director),
 "cast"=case when cardinality(titles."cast")>0 then titles."cast" else excluded."cast" end,
 genres=case when cardinality(titles.genres)>0 then titles.genres else excluded.genres end,
 providers=coalesce(titles.providers,'{}'::jsonb)||excluded.providers,
 imported_at=excluded.imported_at
where titles.deleted_at is null;
commit;
