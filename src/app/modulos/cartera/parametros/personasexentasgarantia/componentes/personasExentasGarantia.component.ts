import { LovPersonasComponent } from './../../../../personas/lov/personas/componentes/lov.personas.component';
import { TipoVinculacionFamiliarComponent } from './../../../../personas/tipovinculacionfamiliar/componentes/tipoVinculacionFamiliar.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-vin-familiares',
  templateUrl: 'personasExentasGarantia.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class PersonasExentasGarantiaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovpersona', { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild('lovpersonadialog', { static: false })
  private lovPersonasDialog: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarPersonaExentaGarantia', 'TCARPERSONAEXENTAGARANTIA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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
    if (this.estaVacio(this.mfiltros)) {
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta('TcarPersonaExentaGarantia', 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'cidentificacion', 'i.pk.cpersona = t.pk');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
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

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }
  /**Muestra lov de personas */
  mostrarLovPersonaDialog(): void {
    this.lovPersonasDialog.showDialog();
  }

  /**Retorno de lov de personas. */
  public fijarLovPersonaDialog(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersonad = reg.registro.cpersona;
      this.mcampos.npersonad = reg.registro.nombre;

      this.registro.pk = reg.registro.cpersona;
      this.registro.ccompania = reg.registro.ccompania;
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.registro.mdatos.cidentificacion = reg.registro.identificacion;

      // this.consultar();
    }
  }



}
