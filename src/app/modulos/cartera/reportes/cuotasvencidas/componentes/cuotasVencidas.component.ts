import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-cuotas-encidas',
  templateUrl: 'cuotasVencidas.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class CuotasVencidasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('persona', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  public todasLasSucursales = true;

  public maxDate: Date = new Date();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'CUOTASVENCIDAS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    if (this.tran !== 627) {
      this.todasLasSucursales = false;
      this.mcampos.ageinicio = this.appService.dtoServicios.mradicacion.cagencia;
      this.mcampos.sucinicio = this.appService.dtoServicios.mradicacion.csucursal;
    }
    if (this.tran === 629) {
      this.mcampos.cusuarioejecutivo = this.appService.dtoServicios.mradicacion['cu'];
    }
    this.mcampos.fproceso = this.fechaactual;
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  consultar() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {

  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.consultar();
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null)
      this.mcampos.ageinicio = 1;
    else
      this.mcampos.ageinicio = null;
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
    this.consultar();
  }

  public actualizarTodasSucursales() {
    this.mcampos.sucinicio = null;
    this.mcampos.ageinicio = null;
  }

  reporteCuotasVencidas(): void {
    if (!this.todasLasSucursales) {
      if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
        this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
      } else {
        this.jasper.parametros.csucursalope = 0;
      }
      if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
        this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
      } else {
        this.jasper.parametros.cagenciaope = 0;
      }
    } else {
      this.jasper.parametros.csucursalope = 0;
      this.jasper.parametros.cagenciaope = 0;
    }
    if (this.mcampos.fproceso != undefined && this.mcampos.fproceso != null && this.mcampos.fproceso != '') {
      this.jasper.parametros.fproceso = this.fechaToInteger(this.mcampos.fproceso);
    } else {
      this.jasper.parametros.fproceso = 0;
    }
    if (this.mcampos.cusuario != undefined && this.mcampos.cusuario != null && this.mcampos.cusuario != '') {
      this.jasper.parametros.cusuarioejecutivo = this.mcampos.cusuario;
    } else {
      this.jasper.parametros.cusuarioejecutivo = '0';
    }
    if (this.tran === 629) {
      this.jasper.parametros.cusuarioejecutivo = this.mcampos.cusuarioejecutivo;
    }

    this.jasper.nombreReporteJasper = '7/cuotasvencidas.jasper';
    this.jasper.nombreArchivo = 'CUOTAS-VENCIDAS';
    this.jasper.generaReporteCore();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }

  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }
}
