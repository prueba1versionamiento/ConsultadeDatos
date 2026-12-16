import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-ope-concedidas',
  templateUrl: 'opeConcedidas.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class OpeConcedidasComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'OPECONCEDIDAS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
    }
  }

  public cambiarSucursal(event: any) {
    if (this.estaVacio(event.value)) {
      this.mfiltros.cagencia = null;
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
    if (this.lagencias && this.lagencias.length >= 2) {
      this.mfiltros.cagencia = this.lagencias[1].value;
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);
    this.ejecutarConsultaCatalogos();
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '5/saldos_vista.jasper';
    this.jasper.nombreArchivo = 'OPERACIONES_VISTA';

    // Agregar parametros
    this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
    this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
    this.jasper.parametros.csucursalproducto = null;
    this.jasper.parametros.cagenciaproducto = null;

    if (this.estaVacio(this.mfiltros.csucursal)) {
      this.jasper.parametros['csucursalproducto'] = null;
      this.jasper.parametros['nsucursalproducto'] = 'TODOS';
    } else {
      this.jasper.parametros.csucursalproducto = [this.mfiltros.csucursal];
      this.jasper.parametros['nsucursalproducto'] = this.lsucursales.find(item => item.value === this.mfiltros.csucursal).label;
    }

    if (this.estaVacio(this.mfiltros.cagencia)) {
      this.jasper.parametros['cagenciaproducto'] = null;
      this.jasper.parametros['nagenciaproducto'] = 'TODOS';
    } else {
      this.jasper.parametros.cagenciaproducto = [this.mfiltros.cagencia];
      this.jasper.parametros['nagenciaproducto'] = this.lagencias.find(item => item.value === this.mfiltros.cagencia).label;
    }

    this.jasper.generaReporteCore();
  }

}
