import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { OpeRecepcionComponent } from './_opeRecepcion.component';
import { OpeAsignacionDetComponent } from './_opeAsignacionDet.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-recepcion-activo',
  templateUrl: 'recepcionActivo.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule, OpeAsignacionDetComponent, OpeRecepcionComponent],
})
export class RecepcionActivoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(OpeRecepcionComponent, { static: false })
  opeAsignacion: OpeRecepcionComponent;

  @ViewChild(OpeAsignacionDetComponent, { static: false })
  opeAsignacionDet: OpeAsignacionDetComponent;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  mostrarUsuario: boolean = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'RECIBEACTIVO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.mostrarUsuario = !(this.tran === 47 && this.mod === 13); //Recepcion Activo Usuario

  }

  inicializarValores() {
    if (!this.mostrarUsuario) {
      this.mcampos.cpersona = this.appService.dtoServicios.mradicacion['cp'];
      this.mcampos.npersona = this.appService.dtoServicios.mradicacion['np'];
      this.opeAsignacionDet.mcampos.cpersona = this.appService.dtoServicios.mradicacion['cp'];
      this.opeAsignacionDet.consultar();
    }
  }
  ngAfterViewInit() {
    this.consultarCatalogos();
    this.inicializarValores();
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const conOpeActivo = this.opeAsignacion.crearDtoConsulta();
    this.addConsultaPorAlias(this.opeAsignacion.alias, conOpeActivo);

    const conOpeCuota = this.opeAsignacionDet.crearDtoConsulta();
    this.addConsultaPorAlias(this.opeAsignacionDet.alias, conOpeCuota);
  }

  private fijarFiltrosConsulta() {
    this.opeAsignacion.fijarFiltrosConsulta();
    this.opeAsignacionDet.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.opeAsignacion.validaFiltrosRequeridos() && this.opeAsignacionDet.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    this.opeAsignacion.postQuery(resp);
    this.opeAsignacionDet.postQuery(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    super.addMantenimientoPorAlias(this.opeAsignacion.alias, this.opeAsignacion.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.opeAsignacionDet.alias, this.opeAsignacionDet.getMantenimiento(2, false, 'TacfOperacionRecepcion', 'pk', 'crecepcion'));
    super.grabar({ multiplecommit: false });
  }

  validaGrabar() {
    return this.opeAsignacion.validaGrabar() && this.opeAsignacionDet.validaGrabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    const tieneAceptado = this.opeAsignacionDet.lregistros.some(reg => reg.mdatos && reg.mdatos.seleccionado === true);
    this.opeAsignacion.postCommitEntityBean(resp, this.getDtoMantenimiento(this.opeAsignacion.alias));
    this.opeAsignacionDet.postCommitEntityBean(resp, this.getDtoMantenimiento(this.opeAsignacionDet.alias));
    if (resp.cod === 'OK') {
      if (!this.estaVacio(this.opeAsignacion)) {
        if (!this.mostrarUsuario) {
          if (tieneAceptado) {
            this.opeAsignacion.enviarDocumentoAceptacion(this.opeAsignacion.registro.pk);
          }
        }
      }
    }

  }

  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.cpersona = reg.registro.cpersona;

      this.opeAsignacionDet.mcampos.cpersona = reg.registro.cpersona;

      this.opeAsignacionDet.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9375, activo: true });
    consultaProf.cantidad = 20;
    this.addConsultaCatalogos('ESTADOCONSERV', consultaProf, this.opeAsignacionDet.lestadosConservacion, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

}
