package com.application.hooksPlus.main

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import androidx.recyclerview.widget.RecyclerView
import androidx.recyclerview.widget.RecyclerView.Adapter
import com.application.hooksPlus.databinding.DotContainerBinding

class DotsAdapter constructor(
    val rootSize: Int,
    val numberOfItems: Int
) : Adapter<DotsAdapter.ViewHolder>() {

    class ViewHolder(binding: DotContainerBinding) : RecyclerView.ViewHolder(binding.root) {
        val onItem: ImageView = binding.onDot
        val offItem: ImageView = binding.offDot
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val binding = DotContainerBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ViewHolder(binding)
    }

    override fun getItemCount(): Int = numberOfItems

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        holder.offItem.visibility = if (!(position == rootSize - 1)) View.VISIBLE
        else View.GONE
        holder.onItem.visibility = if (position == rootSize - 1) View.VISIBLE
        else View.GONE
    }
}