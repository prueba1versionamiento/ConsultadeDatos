import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
  selector: 'app-cartera-vencida-gestor',
  templateUrl: 'carteraVencidaGestor.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class CarteraVencidaGestorComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('carvencidagestor', { static: false })
  public jaspercarvencida: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any = [];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  public verificatran = false;

  public muestracobranza = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'CARTERAVENCIDAGESTOR', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mfiltros.ffin = this.fechaactual;
    this.consultarCatalogos();

    if (this.tran === 631 || this.tran === 632) {
      this.verificatran = true;
      if (this.tran === 632) {
        this.muestracobranza = false;
      }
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
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
  }

  grabar(): void {
    this.rqMantenimiento.generarreporte = false;
    super.grabar();
  }

  public postCommit(resp: any) {
  }

  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }


  public descargarReporte(): void {

    // Agregar parametros
    if (this.mcampos.csucursal != undefined && this.mcampos.csucursal != null) {
      this.jaspercarvencida.parametros.csucursalcartera = this.mcampos.csucursal;
      this.jaspercarvencida.parametros.nombresucursal = this.obtenerEtiqueta(this.mcampos.csucursal, this.lsucursales);
    } else {
      this.jaspercarvencida.parametros.csucursalcartera = 0;
      this.jaspercarvencida.parametros.nombresucursal = "TODAS";
    }

    this.jaspercarvencida.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);

    if (this.mcampos.cusuario != undefined && this.mcampos.cusuario != null && this.mcampos.cusuario != '') {
      this.jaspercarvencida.parametros.cusuariogestor = this.mcampos.cusuario;
      this.jaspercarvencida.parametros.nombregestor = this.mcampos.npersona;
    } else {
      this.jaspercarvencida.parametros.cusuariogestor = '0';
      this.jaspercarvencida.parametros.nombregestor = "TODOS";
    }

    if (this.tran === 632) {
      this.jaspercarvencida.parametros.cusuariogestor = this.appService.dtoServicios.mradicacion.cusuario;
      this.jaspercarvencida.parametros.nombregestor = this.appService.dtoServicios.mradicacion.np;
    }

    this.jaspercarvencida.nombreReporteJasper = '7/carteravencidaporgestor.jasper';
    this.jaspercarvencida.nombreArchivo = 'CARTERA-VENCIDA-GESTOR-COBRANZA';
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
