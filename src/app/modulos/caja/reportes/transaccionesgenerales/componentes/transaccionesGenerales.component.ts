import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-transacciones-generales',
  templateUrl: 'transaccionesGenerales.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class TransaccionesGeneralesComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('reptransacefe', { static: false })
  public jasper: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public permitirTodo = false;
  public permitirAgencia = false;
  public todasLasSucursales = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'DEPCHEQUE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.mfiltros.finicio = this.fechaactual;
    this.mfiltros.ffin = this.fechaactual;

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

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    this.ejecutarConsultaCatalogos();
    const mfiltroparametrosReporteTodo = {
      't.pk.codigo =': "'REPORTEPERMITIRTODO'"
    };
    const consultaParamReporteTodo = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteTodo);
    this.addConsultaPorAlias('REPORTEPERMITIRTODO', consultaParamReporteTodo);

    const mfiltroparametrosReporteAgencia = {
      't.pk.codigo =': "'REPORTEPERMITIRAGENCIA'"
    };
    const consultaParamReporteAgencia = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametrosReporteAgencia);
    this.addConsultaPorAlias('REPORTEPERMITIRAGENCIA', consultaParamReporteAgencia);
    super.consultar();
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
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod == 'OK') {

      if (typeof (resp.REPORTEPERMITIRAGENCIA) != "undefined") {
        let rolesAccionesAgencia = resp.REPORTEPERMITIRAGENCIA.texto != null ? resp.REPORTEPERMITIRAGENCIA.texto : "";
        let listaRolesPermitidosAgencia = rolesAccionesAgencia.split(",");
        listaRolesPermitidosAgencia.forEach(rol => {
          if (rol == this.appService.crol) {
            this.permitirAgencia = true;
          }
        });
      }

      if (typeof (resp.REPORTEPERMITIRTODO) != "undefined") {
        let rolesAccionesTodo = resp.REPORTEPERMITIRTODO.texto != null ? resp.REPORTEPERMITIRTODO.texto : "";
        let listaRolesPermitidosTodo = rolesAccionesTodo.split(",");
        listaRolesPermitidosTodo.forEach(rol => {
          if (rol == this.appService.crol) {
            this.permitirTodo = true;
          }
        });
      }
    }
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '4/transacciones_generales.jasper';
    this.jasper.nombreArchivo = 'Transacciones Generales';

    // Agregar parametros
    this.jasper.parametros.fcorte = this.fechaToInteger(this.mfiltros.finicio);
    this.jasper.parametros.impresionreporte = 1;
    if (this.permitirTodo) {
      if (this.mfiltros.cusuario != undefined && this.mfiltros.cusuario != null) {
        this.jasper.parametros.usuariocajero = this.mfiltros.cusuario //+ "|long";
      } else {
        this.mostrarMensajeError('SELECCIONE UN USUARIO')
        return;
      }
    } else {
      this.jasper.parametros.usuariocajero = this.appService.dtoServicios.mradicacion['cu'] //+ '|long';
    }
    this.jasper.generaReporteCore();
  }

}
