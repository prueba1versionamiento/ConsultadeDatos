import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { LovConceptoComponent } from '@cima/modulos/monetario/lov/concepto/componentes/lov.concepto.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-disminucion-efectivo',
  templateUrl: 'disminucionEfectivo.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovConceptoComponent],
})
export class DisminucionEfectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('tabla', { static: false }) tabla: ElementRef;

  @ViewChild(LovConceptoComponent, { static: false })
  private lovConcepto: LovConceptoComponent;


  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

  consultaRubros = true;

  public total = 0;

  public mensaje = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();

    this.ltipoidentificacion = [];
    this.ltipoidentificacion.push({ label: '...', value: null });
    this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
    this.ltipoidentificacion.push({ label: 'PASAPORTE', value: 'E' });
  }

  ngAfterViewInit() {
  }

  actualizar() {
    super.actualizar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
    this.rqConsulta.mdatos.cconcepto = this.mcampos.cconcepto;
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.total)) {
      this.mostrarMensajeError('INGRESO MONTO');
      return;
    }
    if (this.estaVacio(this.rqMantenimiento.comentario)) {
      this.mostrarMensajeError('COMENTARIO REQUERIDO');
      return;
    }
    if (this.tran === 12 || this.tran === 14) {
      if (this.estaVacio(this.rqMantenimiento.tipoidentipersonatran)) {
        this.mostrarMensajeError('TIPO DE IDENTIFICACIÓN REQUERIDA');
        return;
      }
      if (this.estaVacio(this.rqMantenimiento.identipersonatran)) {
        this.mostrarMensajeError('IDENTIFICACIÓN REQUERIDA');
        return;
      }
      if (this.estaVacio(this.rqMantenimiento.nombrepersonatran)) {
        this.mostrarMensajeError('NOMBRE REQUERIDO');
        return;
      }
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.monto = this.total;
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      this.mensaje = resp.mensaje;
    }
  }

  public sumaTotal() {
    this.total = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.monto) && !isNaN(item.monto)) {
          this.total += parseFloat(item.monto);
        }
      }
    }
    this.total = parseFloat(this.total.toFixed(2));
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '4/egresoingresoefectivo.jasper';
    if (this.tran === 12) {
      this.jasper.nombreArchivo = 'REPORTE-EGRESO-EFECTIVO';
    } else if (this.tran === 14) {
      this.jasper.nombreArchivo = 'REPORTE-INGRESO-EFECTIVO';
    } else if (this.tran === 15) {
      this.jasper.nombreArchivo = 'REPORTE-INGRESO-SEGUROS';
    }

    this.jasper.parametros.nreporte = this.titulo;

    const ctransaccion = [];
    ctransaccion.push(this.tran);

    this.jasper.parametros.ctr = ctransaccion;
    this.jasper.parametros.mensaje = this.mensaje;
    this.jasper.generaReporteCore();
  }


  /**Muestra lov de personas */
  mostrarLovConcepto(): void {
    this.lovConcepto.showDialog();
    this.lovConcepto.consultar();
  }

  /**Retorno de lov de personas. */
  fijarLovConceptoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cconcepto = reg.registro.cconcepto;
      this.mcampos.nconcepto = reg.registro.nombre;
      this.mfiltros.cconcepto = reg.registro.cconcepto;
      this.rqMantenimiento.cconcepto = reg.registro.cconcepto;
      this.consultar();
    }
  }

}
