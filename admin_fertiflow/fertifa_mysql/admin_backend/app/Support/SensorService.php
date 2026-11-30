<?php

namespace App\Support;

use App\Models\AktivitasSensor;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * Padanan ensureSensorsForUsers / createSensorForUser pada lib/sensors.js.
 */
class SensorService
{
    /**
     * Pastikan setiap pengguna yang punya perangkat memiliki satu dokumen
     * aktivitas_sensor, lalu kembalikan semua entri yang di-key id_user.
     *
     * @param  Collection<int, User>  $users
     * @return Collection<string, AktivitasSensor>
     */
    public static function ensureForUsers(Collection $users): Collection
    {
        $entries = AktivitasSensor::all()->keyBy('id_user');
        $index = 0;

        foreach ($users as $user) {
            if (! $user->device) {
                continue;
            }

            if (! $entries->has($user->id_user)) {
                $sensor = self::createForUser($user, $index);
                if ($sensor) {
                    $entries->put($user->id_user, $sensor);
                }
            }

            $index++;
        }

        return $entries;
    }

    public static function createForUser(User $user, int $index = 0): ?AktivitasSensor
    {
        if (! $user->device) {
            return null;
        }

        return AktivitasSensor::updateOrCreate(
            ['id_sensor' => 'sensor_'.$user->id_user],
            FirestoreData::buildSensorRecord($user, $index)
        );
    }
}
