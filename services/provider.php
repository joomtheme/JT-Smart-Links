<?php
/** @license GPL-2.0-or-later */
defined('_JEXEC') or die;

use Joomla\CMS\Extension\PluginInterface;
use Joomla\CMS\Factory;
use Joomla\CMS\Plugin\PluginHelper;
use Joomla\DI\Container;
use Joomla\DI\ServiceProviderInterface;
use Joomtheme\Plugin\System\JtSmartLinks\Extension\JtSmartLinks;

return new class implements ServiceProviderInterface {
    public function register(Container $container): void
    {
        $container->set(PluginInterface::class, $container->lazy(JtSmartLinks::class, static function (Container $container) {
            $plugin = new JtSmartLinks((array) PluginHelper::getPlugin('system', 'jtsmartlinks'));
            $plugin->setApplication(Factory::getApplication());
            return $plugin;
        }));
    }
};
