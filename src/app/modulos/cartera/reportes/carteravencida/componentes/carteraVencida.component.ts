import { Component, OnInit, ViewChild } from '@angular/core';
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
  selector: 'app-cartera-por-vencer',
  templateUrl: 'carteraVencida.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class CarteraVencidaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('carvencida', { static: false })
  public jaspercarvencida: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any = [];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  public verificatran = false;

  public muestracobranza = true;

  public esUsuarioApoyo = false;

  public datosApoyo: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'CARTERAVENCIDA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mfiltros.ffin = this.fechaactual;
    this.consultarCatalogos();
    if (this.tran === 624 || this.tran === 625 || this.tran === 1020) {
      this.verificatran = true;
      if (this.tran === 624 || this.tran === 1020) {
        this.muestracobranza = false;
      }
    }
    if (this.tran === 1020) {
      this.consultar();
    }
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    const consulta = super.crearConsulta('TbpmUsuarioApoyo', 'N', 't.cusuarioapoyo', {}, {});
    consulta.addFiltroCondicion('pk.cusuario', this.appService.dtoServicios.mradicacion.cusuario, "=");
    consulta.addSubqueryPorSentencia('select p.nombre from TperPersonaDetalle p where (p.pk.ccompania, p.pk.cpersona) = (select a.pk.ccompania, a.cpersona from TsegUsuarioDetalle a where a.pk.cusuario=t.pk.cusuario)', 'nombreAsesor');
    this.addConsultaPorAlias('USUARIOAPOYO', consulta);
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
      if (resp.USUARIOAPOYO !== null) {
        this.esUsuarioApoyo = true;
        this.datosApoyo = resp.USUARIOAPOYO;
        this.mcampos.csucursal = this.datosApoyo.csucursal;
        this.fijarListaAgencias(this.mcampos.csucursal);
      } else {
        this.mostrarMensajeNoApoyo();
      }
    }
  }

  mostrarMensajeNoApoyo() {
    this.mostrarMensajeError('EL USUARIO ' + this.appService.dtoServicios.mradicacion.cusuario + ' NO ESTÁ REGISTRADO COMO USUARIO DE APOYO PARA UN ASESOR DE CRÉDITO');
  }

  grabar(): void {
    this.rqMantenimiento.generarreporte = false;
    super.grabar();
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      this.descargarReporte();
    }
  }

  mostrarLovUsuarios(): void {
    if (this.tran === 624 || this.tran === 625) {
      this.lovUsuarios.mostrarSucursal = false;
      this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }
    this.lovUsuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }


  public descargarReporte(): void {
    if (this.tran === 1020 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    this.jaspercarvencida.rqMantenimiento.generarreporte = true;
    this.jaspercarvencida.nombreReporteJasper = '7/carteravencida.jasper';
    this.jaspercarvencida.nombreArchivo = 'CARTERA-VENCIDA-TOTAL';

    // Agregar parametros
    this.jaspercarvencida.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
    this.jaspercarvencida.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
    this.jaspercarvencida.parametros.cusuarioejecutivo = this.mfiltros.cusuario;
    this.jaspercarvencida.parametros.nasesor = this.mcampos.npersona;

    this.jaspercarvencida.parametros.csucursalcartera = !this.estaVacio(this.mcampos.csucursal) ? this.mcampos.csucursal + '|long' : null;
    this.jaspercarvencida.parametros.nsucursalcartera = !this.estaVacio(this.mcampos.csucursal) ? this.obtenerEtiqueta(this.mcampos.csucursal, this.lsucursales) : null;

    if (!this.estaVacio(this.jaspercarvencida.parametros.csucursalcartera) && (!this.estaVacio(this.jaspercarvencida.parametros.cusuarioejecutivo) || this.tran == 624 || this.tran === 1020)) {
      this.jaspercarvencida.nombreArchivo = 'CARTERA-VENCIDA-SUCURSAL-EJECUTIVO';
      this.jaspercarvencida.nombreReporteJasper = '7/carteravencidaporsucursalejecutivo.jasper';
      this.jaspercarvencida.parametros.cusuariope = '0';
      if (this.tran === 624) {
        this.jaspercarvencida.parametros.cusuarioejecutivo = this.appService.dtoServicios.mradicacion.cusuario;
        this.jaspercarvencida.parametros.nasesor = this.appService.dtoServicios.mradicacion.np;

      }
      if (this.tran === 1020) {
        this.jaspercarvencida.parametros.cusuarioejecutivo = this.datosApoyo.cusuarioapoyo;
        this.jaspercarvencida.parametros.nasesor = this.datosApoyo.mdatos.nombreAsesor;
      }
    } else if (!this.estaVacio(this.jaspercarvencida.parametros.csucursalcartera)) {
      this.jaspercarvencida.nombreArchivo = 'CARTERA-VENCIDA-SUCURSAL';
      this.jaspercarvencida.nombreReporteJasper = '7/carteravencidaporsucursal.jasper';
    } else if (!this.estaVacio(this.jaspercarvencida.parametros.cusuarioejecutivo)) {
      this.jaspercarvencida.nombreArchivo = 'CARTERA-VENCIDA-EJECUTIVO';
      this.jaspercarvencida.nombreReporteJasper = '7/carteravencidaporejecutivo.jasper';
    }
    this.jaspercarvencida.nombreArchivo += '-' + this.integerToFormatoFechaISO(Number(this.appService.dtoServicios.mradicacion.fcontable));

    this.jaspercarvencida.generaReporteCore();
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;

    if (componente.lsucursales.length > 1) {
      componente.mcampos.csucursal = componente.appService.dtoServicios.mradicacion.csucursal;
      componente.fijarListaAgencias(componente.mcampos.csucursal);
    }
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];

    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
    if (!this.estaVacio(this.mcampos.csucursal)) {
      this.mcampos.cagencia = this.lagencias[0].value;
    }

  }
}
