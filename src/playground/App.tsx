import PerformanceCalendar from '../react/PerformanceCalendar/PerformanceCalendar'
import { usePerformances } from '../react/usePerformances'
import { getPerformances as ticketTailor } from '../adapters/tickettailor'
import { getPerformances as eventbrite } from '../adapters/eventbrite'



function App() {

  const { performances, loading, error } = usePerformances(eventbrite)

  if (loading) return <p>Loading performances…</p>
  if (error) return <p>Couldn't load performances.</p>

  return (
    <PerformanceCalendar performances={performances} year={2027} month={1} displayAvailability={true} />
  )
}

export default App
