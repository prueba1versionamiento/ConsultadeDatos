import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

import { LovAseguradoraComponent } from '../../../lov/aseguradora/componentes/lov.aseguradora.component';
import { LovTipoSeguroComponent } from '../../../lov/tiposeguro/componentes/lov.tipoSeguro.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-aseguradora-tipo-seguro',
  templateUrl: 'aseguradoraTipoSeguro.html',
  standalone: true,
  imports: [SharedModule, LovAseguradoraComponent, LovTipoSeguroComponent],
})
export class AseguradoraTipoSeguroComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovAseguradoraComponent, { static: false })
  private lovaseguradora: LovAseguradoraComponent;

  @ViewChild(LovTipoSeguroComponent, { static: false })
  private lovtiposeguro: LovTipoSeguroComponent;

  public lfpago: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarTipoSegXaseguradora', 'ASEGURADORATIPOSEGURO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llenarFormaPago();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.crearNuevo();
    this.registro.pk.ctiposeguro = null;
    this.registro.pk.caseguradora = this.mfiltros.pk_caseguradora;
    this.registro.mdatos.naseguradora = this.mcampos.nombre;
    this.registro.formapago = 'D';

  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.caseguradora', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TcarTipoSeguro', 'nombre', 'tnombre', 't.pk.ctiposeguro = i.pk');
    consulta.addSubquery('TcarAseguradora', 'comentario', 'naseguradora', 't.pk.caseguradora = i.pk');
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de aseguradora */
  mostrarlovaseguradora(): void {
    this.lovaseguradora.showDialog();
  }


  /**Retorno de lov de aseguradora. */
  fijarLovAseguradoraSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nombre = reg.registro.comentario;
      this.mfiltros.pk_caseguradora = reg.registro.pk;

    }
  }

  /**Muestra lov de tipo seguro */
  mostrarlovtiposaldo(): void {
    this.lovtiposeguro.showDialog();
  }


  /**Retorno de lov de tipo seguro. */
  fijarLovTipoSeguroSele(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.tnombre = reg.registro.nombre;
      this.registro.pk.ctiposeguro = reg.registro.pk;

    }
  }

  llenarFormaPago() {
    this.lfpago = [];
    this.lfpago.push({ label: 'DESEMBOLSO', value: 'D' });
    this.lfpago.push({ label: 'COUTA', value: 'C' });

  }

}
