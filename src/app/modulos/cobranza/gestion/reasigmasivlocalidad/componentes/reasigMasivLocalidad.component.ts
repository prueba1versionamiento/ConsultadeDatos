import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-reasig-masiv-asesor',
  templateUrl: 'reasigMasivLocalidad.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent],
})
export class ReasigMasivLocalidadComponent extends BaseComponent implements OnInit {

  @ViewChild('formcampos', { static: false }) formcampos: NgForm;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild('asesordestino', { static: false })
  private lovUsuariosDestino: LovUsuariosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'ASIGNACIONLOCALIDAD', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formcampos);
    this.consultarCatalogos();
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.rqMantenimiento.csucursalactual = this.mcampos.csucursal;
    this.rqMantenimiento.cagenciaactual = this.mcampos.cagencia;
    this.rqMantenimiento.cpersonadestino = this.mcampos.cpersonadestino;
    super.grabar();
  }

  validaGrabar(): boolean {
    return super.validaGrabar() && super.validaFiltrosConsulta('CAMPOS REQUERIDOS');
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  public cambiarSucursal(event: any) {
    if (this.estaVacio(event.value)) {
      this.mcampos.cagencia = null;
      return;
    }
    this.fijarListaAgencias(Number(event.value));
  }

  public cambiarAgencia(event: any) {
    this.consultar();
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
        }
      }
    }
    this.mcampos.cagencia = this.lagencias[1].value;
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);
    this.ejecutarConsultaCatalogos();
  }

  mostrarLovUsuariosDestino(): void {
    this.lovUsuariosDestino.showDialog();
  }

  fijarLovUsuariosDestinoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersonadestino = reg.registro.mdatos.cpersona;
      this.mcampos.npersonadestino = reg.registro.mdatos.npersona;
    }
  }

}
