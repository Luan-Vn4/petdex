import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import dexMascot from '../assets/dex.jpg'
import type { Pet } from '../domain/types'

export function PetList({ pets }: { pets: Pet[] }) {
  return (
    <ul className="pet-list">
      {pets.map((pet) => (
        <li key={pet.id}>
          <Link className="pet-item" to={`/pets/${pet.id}`}>
            <img src={pet.photoUrl || dexMascot} alt="" />
            <span>
              <b>{pet.name}</b>
              <br />
              <span className="muted">{pet.breed}</span>
            </span>
            <ChevronRight aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
