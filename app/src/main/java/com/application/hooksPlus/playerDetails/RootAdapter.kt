package com.application.hooksPlus.playerDetails

import android.view.LayoutInflater
import android.view.ViewGroup
import android.widget.ImageView
import androidx.recyclerview.widget.RecyclerView
import com.application.hooksPlus.databinding.KeyContainerBinding
import com.application.hooksPlus.support.IntentArguments.LetterParameters

class RootAdapter constructor(
    val rootList: List<LetterParameters>
) : RecyclerView.Adapter<RootAdapter.ViewHolder>() {

    class ViewHolder(binding: KeyContainerBinding) : RecyclerView.ViewHolder(binding.root) {
        val letterImageView: ImageView = binding.key.letterImageView
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val binding = KeyContainerBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ViewHolder(binding)
    }

    override fun getItemCount() = rootList.size

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        holder.letterImageView.setImageResource(rootList[position].viewSource)
        holder.letterImageView.visibility = rootList[position].visibilityValue
    }
}