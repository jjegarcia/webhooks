package com.application.hooksPlus.playerDetails

import androidx.appcompat.app.AppCompatActivity
import android.os.Bundle
import android.os.Parcelable
import android.view.View
import com.application.hooksPlus.databinding.ActivityPlayerDetailsBinding
import com.application.hooksPlus.support.IntentArguments
import com.application.hooksPlus.support.ListenerInterface

class PlayerDetailsActivity : AppCompatActivity(), ListenerInterface {
    private lateinit var binding: ActivityPlayerDetailsBinding
    lateinit var playerDetailsViewModel: PlayerDetailsViewModel

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val playerArguments = intent.getParcelableExtra<IntentArguments.PlayerInfo>("playerDetails")
        playerDetailsViewModel = playerArguments?.let { PlayerDetailsViewModel(it) }!!
        binding = ActivityPlayerDetailsBinding.inflate(layoutInflater)
        binding.apply {
            setContentView(root)
            viewModel = playerDetailsViewModel
            lifecycleOwner = this@PlayerDetailsActivity
        }

        playerDetailsViewModel.initialisePlayer(this, binding.playerDetailsRecyclerView, binding.rootResultsRecyclerView, playerArguments.name)
    }

    override fun back(view: View) {
        finish()
    }

    override fun callNextActivity(view: View, intentArguments: Parcelable) {}

    override fun callNextActivity(view: View, intentArguments: Parcelable, displayPlayerDetails: Boolean) {}
}
