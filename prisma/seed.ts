import { PrismaClient, CollegeType } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const cities = [
    { city: "Mumbai", state: "Maharashtra" },
    { city: "Bangalore", state: "Karnataka" },
    { city: "Delhi", state: "Delhi" },
    { city: "Chennai", state: "Tamil Nadu" },
    { city: "Pune", state: "Maharashtra" }
  ]

  const types: CollegeType[] = ["GOVERNMENT", "PRIVATE", "DEEMED"]

  for (let i = 1; i <= 50; i++) {
    const location = cities[i % cities.length]
    
    await prisma.college.create({
      data: {
        name: `College of Engineering and Science ${i}`,
        slug: `college-of-engineering-and-science-${i}`,
        location: `${location.city}, ${location.state}`,
        city: location.city,
        state: location.state,
        type: types[i % types.length],
        rating: 3 + ((i % 5) * 0.5),
        reviewCount: 0,
        established: 1950 + i,
        description: `This is a prestigious college located in ${location.city}.`,
        courses: {
          create: [
            { name: "B.Tech Computer Science", degree: "B.Tech", duration: 4, feesPerYear: 100000 + (i * 1000), totalFees: 400000 + (i * 4000), seats: 120, eligibility: "12th Science" },
            { name: "B.Tech Electronics", degree: "B.Tech", duration: 4, feesPerYear: 90000 + (i * 1000), totalFees: 360000 + (i * 4000), seats: 60, eligibility: "12th Science" }
          ]
        },
        placements: {
          create: [
            { year: 2024, avgPackageLPA: 5 + (i % 5), highestPackageLPA: 20 + (i % 10), placementRate: 80 + (i % 20), topRecruiters: ["TCS", "Infosys", "Google", "Amazon"] }
          ]
        }
      }
    })
  }

  console.log("Seeding finished with 50 colleges.")
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
