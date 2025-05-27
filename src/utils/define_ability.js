const { AbilityBuilder, Ability } = require('@casl/ability')

function define_ability_for(user) {
  const { can, rules } = new AbilityBuilder(Ability)
  const role = user?.role

  if (role === 'admin') {
    can('manage', 'all')
  } else if (role === 'staff') {
    can('manage', 'Member')
    can('read', 'Dashboard')
  } else if (role === 'member') {
    can('read', 'Dashboard')
    can('read', 'Self')
  } else if (role === 'instructor') {
    can('read', 'TrainingSchedule')
  }

  return new Ability(rules)
}

module.exports = { define_ability_for }
